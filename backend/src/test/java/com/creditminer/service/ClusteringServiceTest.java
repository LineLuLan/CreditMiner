package com.creditminer.service;

import com.creditminer.config.ModelConfig;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import weka.clusterers.SimpleKMeans;
import weka.core.Attribute;
import weka.core.DenseInstance;
import weka.core.Instance;
import weka.core.Instances;
import weka.filters.Filter;
import weka.filters.unsupervised.attribute.Normalize;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Random;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Tests for {@link ClusteringService}. Covers the null-safety branches of
 * {@link ClusteringService#assign(Instance)} and
 * {@link ClusteringService#assignFromEnriched(Instance)}.
 */
class ClusteringServiceTest {

    @Test
    void deterministicRestartsSelectMinimumSquaredErrorAndFinalSilhouette() throws Exception {
        Instances data = new Instances("restart-fixture", new ArrayList<>(List.of(
                new Attribute("x"), new Attribute("y"))), 0);
        for (double[] row : new double[][]{{0, 0}, {.1, .2}, {.2, .1}, {1, 1},
                {1.1, 1.2}, {1.2, 1.1}, {2, 0}, {2.1, .1}, {2.2, .2}}) {
            data.add(new DenseInstance(1, row));
        }
        var service = new ClusteringService(null);
        var chosen = service.trainBest(data, 3);
        double minimum = Double.POSITIVE_INFINITY;
        int expectedSeed = -1;
        for (int seed : ClusteringService.RESTART_SEEDS) {
            var candidate = service.train(data, 3, true, seed);
            if (candidate.getSquaredError() < minimum) {
                minimum = candidate.getSquaredError();
                expectedSeed = seed;
            }
        }
        assertEquals(minimum, chosen.getSquaredError());
        assertEquals(expectedSeed, chosen.getSeed());
        assertEquals(chosen.getSquaredError(), service.trainBest(data, 3).getSquaredError());
        assertTrue(service.silhouette(data, chosen) > .7);
    }

    @Test
    void contextLoads() {
        ModelConfig cfg = Mockito.mock(ModelConfig.class);
        ClusteringService svc = new ClusteringService(cfg);
        assertNotNull(svc);
    }

    @Test
    void assignReturnsMinusOneWhenClustererNotLoaded() throws Exception {
        ModelConfig cfg = Mockito.mock(ModelConfig.class);
        Mockito.when(cfg.getClusterer()).thenReturn(null);
        ClusteringService svc = new ClusteringService(cfg);
        assertEquals(-1, svc.assign(null));
    }

    @Test
    void assignFromEnrichedReturnsMinusOneWhenAnyArtifactMissing() throws Exception {
        // Case 1: clusterer null
        ModelConfig cfg = Mockito.mock(ModelConfig.class);
        Mockito.when(cfg.getClusterer()).thenReturn(null);
        ClusteringService svc = new ClusteringService(cfg);
        assertEquals(-1, svc.assignFromEnriched(buildSingleAttrInstance()));

        // Case 2: header null even if clusterer exists
        ModelConfig cfg2 = Mockito.mock(ModelConfig.class);
        Mockito.when(cfg2.getClusterer()).thenReturn(Mockito.mock(weka.clusterers.Clusterer.class));
        Mockito.when(cfg2.getClustererNormalizer()).thenReturn(Mockito.mock(weka.filters.Filter.class));
        Mockito.when(cfg2.getClustererInputHeader()).thenReturn(null);
        ClusteringService svc2 = new ClusteringService(cfg2);
        assertEquals(-1, svc2.assignFromEnriched(buildSingleAttrInstance()));
    }

    @Test
    void assignFromEnrichedIsStableUnderConcurrentCalls() throws Exception {
        int rows = 400;
        int threads = 16;
        ArrayList<Attribute> attributes = new ArrayList<>();
        for (String feature : ClusteringService.CLUSTER_FEATURES) {
            attributes.add(new Attribute(feature));
        }
        Instances features = new Instances("cluster-features", new ArrayList<>(attributes), rows);
        attributes.add(new Attribute("Default", List.of("No", "Yes")));
        attributes.add(new Attribute("LIMIT_X"));
        Instances enriched = new Instances("enriched", attributes, rows);
        enriched.setClassIndex(enriched.attribute("Default").index());
        Random random = new Random(42);
        for (int i = 0; i < rows; i++) {
            double[] values = new double[enriched.numAttributes()];
            for (int j = 0; j < features.numAttributes(); j++) {
                values[j] = random.nextDouble() * 5;
            }
            features.add(new DenseInstance(1, Arrays.copyOf(values, features.numAttributes())));
            values[enriched.classIndex()] = random.nextInt(2);
            values[enriched.attribute("LIMIT_X").index()] = random.nextDouble() * 5;
            enriched.add(new DenseInstance(1, values));
        }

        Normalize normalizer = new Normalize();
        normalizer.setInputFormat(features);
        SimpleKMeans clusterer = new SimpleKMeans();
        clusterer.setNumClusters(3);
        clusterer.setSeed(42);
        clusterer.setPreserveInstancesOrder(true);
        clusterer.buildClusterer(Filter.useFilter(features, normalizer));
        ModelConfig cfg = Mockito.mock(ModelConfig.class);
        Mockito.when(cfg.getClusterer()).thenReturn(clusterer);
        Mockito.when(cfg.getClustererNormalizer()).thenReturn(normalizer);
        Mockito.when(cfg.getClustererInputHeader()).thenReturn(new Instances(features, 0));
        ClusteringService service = new ClusteringService(cfg);
        int[] expected = new int[rows];
        for (int i = 0; i < rows; i++) {
            expected[i] = service.assignFromEnriched(enriched.instance(i));
            assertTrue(expected[i] >= 0);
        }

        ExecutorService pool = Executors.newFixedThreadPool(threads);
        CyclicBarrier start = new CyclicBarrier(threads);
        var errors = new ConcurrentLinkedQueue<Exception>();
        List<Future<int[]>> runs = new ArrayList<>();
        try {
            for (int t = 0; t < threads; t++) {
                int shift = t;
                runs.add(pool.submit(() -> {
                    int[] actual = new int[rows];
                    start.await();
                    for (int i = 0; i < rows; i++) {
                        int row = (i + shift) % rows;
                        try {
                            actual[row] = service.assignFromEnriched(enriched.instance(row));
                        } catch (Exception e) {
                            errors.add(e);
                        }
                    }
                    return actual;
                }));
            }
            List<int[]> results = new ArrayList<>();
            for (Future<int[]> run : runs) {
                results.add(run.get());
            }
            assertTrue(errors.isEmpty(), () -> errors.size() + " assignment exceptions, first: " + errors.peek());
            for (int[] actual : results) {
                for (int row = 0; row < rows; row++) {
                    assertEquals(expected[row], actual[row], "Unexpected cluster for row " + row);
                }
            }
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void summarizesOnlyCreditBehaviourFeaturesAndComputesDefaultRate() {
        Instances data = creditRows();
        ClusteringService service = new ClusteringService(Mockito.mock(ModelConfig.class));

        var clusters = service.summarize(data, new int[] {0, 0, 1}, 2);

        assertEquals(2, clusters.size());
        assertEquals(0.5, clusters.get(0).getDefaultRate(), 0.0001);
        assertEquals(1.0, clusters.get(1).getDefaultRate(), 0.0001);
        assertEquals(ClusteringService.CLUSTER_FEATURES,
                new ArrayList<>(clusters.get(0).getCentroid().keySet()));
        assertEquals("Persistent delayers", clusters.get(1).getPersonaName());
        assertTrue(clusters.get(1).getDescription().contains("months delayed"));
    }

    private static Instance buildSingleAttrInstance() {
        Attribute a = new Attribute("x");
        Instances ds = new Instances("t", new ArrayList<>(List.of(a)), 1);
        DenseInstance inst = new DenseInstance(1.0, new double[] { 0.5 });
        ds.add(inst);
        return ds.instance(0);
    }

    private static Instances creditRows() {
        ArrayList<Attribute> attributes = new ArrayList<>();
        attributes.add(new Attribute("ID"));
        for (String feature : ClusteringService.CLUSTER_FEATURES) {
            attributes.add(new Attribute(feature));
        }
        attributes.add(new Attribute("RISK_TIER", new ArrayList<>(List.of("Low", "Medium", "High"))));
        attributes.add(new Attribute("Default", new ArrayList<>(List.of("No", "Yes"))));
        Instances data = new Instances("credit", attributes, 3);
        data.setClassIndex(data.attribute("Default").index());
        add(data, 1, new double[] {0.2, 0.3, 0.4, 0, 0, 0.1, 100000, 30}, "Low", "No");
        add(data, 2, new double[] {0.8, 0.9, 0.1, 2, 3, 0.5, 50000, 45}, "Medium", "Yes");
        add(data, 3, new double[] {1.5, 1.2, 0.05, 5, 6, 1.2, 30000, 55}, "High", "Yes");
        return data;
    }

    private static void add(
            Instances data, long id, double[] features, String riskTier, String defaultValue) {
        double[] values = new double[data.numAttributes()];
        values[0] = id;
        System.arraycopy(features, 0, values, 1, features.length);
        values[values.length - 2] = data.attribute("RISK_TIER").indexOfValue(riskTier);
        values[values.length - 1] = data.attribute("Default").indexOfValue(defaultValue);
        data.add(new DenseInstance(1.0, values));
    }
}
