import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Intent: draw the report's structural figures from inspectable layout data.
// Status: validate every diagram before writing the first SVG.
// Next: render the approved SVGs on the host. Blockers: none for SVG output.
// Confidence: the report handoff records the source of each label.
const out = fileURLToPath(new URL('../../docs/report/figures/diagrams/', import.meta.url));
const width = 1400;
const palette = {
  blue: ['#F3F6FA', '#2F62E8'], teal: ['#F1FAF8', '#1A9E8F'],
  purple: ['#F8F4FD', '#8A4FD6'], orange: ['#FFF8EF', '#D68A1C'],
  neutral: ['#FFFFFF', '#9CA3AF'], idle: ['#F3F6FA', '#CBD1DA'],
};

function node(id, x, y, w, h, lines, color = 'blue', kind = 'process') {
  const [fill, stroke] = palette[color];
  return { id, x, y, w, h, lines, fill, stroke, kind };
}
function lane(title, x, y, w, h) { return { title, x, y, w, h }; }
function note(x, y, w, h, lines) { return { x, y, w, h, lines }; }
function edge(from, to, side = 'RL', via = [], extra = {}) {
  return { from, to, side, via, ...extra };
}
function diagram(name, title, height, nodes, edges, lanes = [], notes = []) {
  return { name: 'fig-' + name, title, height, nodes, edges, lanes, notes };
}

function methodology() {
  const activities = [
    ['Business', 'understanding'], ['Data understanding', 'Phase 1'],
    ['Data preparation', 'Phases 2 and 3'], ['Modeling', 'Phases 5, 6, 7 and 10'],
    ['Evaluation', 'Phases 5 and 10'], ['Deployment for', 'demonstration', 'Phase 9'],
  ];
  const artifacts = [
    ['Target definition', 'Model selection rule'],
    ['phase1_raw.arff', 'phase1_describe.json'],
    ['Phase 2', 'clean.arff', 'phase2_report.json', 'phase2_outliers.json', 'Phase 3', 'enriched.arff', 'phase3_report.json'],
    ['Models', 'Comparison CSV', 'Centroids', 'rules.json', 'phase10_sequences.json'],
    ['Error matrices', 'Curve coordinates', 'Importance', 'Feature experiment'],
    ['phase9_insight_facts.json', 'API', 'Dashboard', 'CLI'],
  ];
  const nodes = [], edges = [];
  for (let i = 0; i < activities.length; i++) {
    const x = 16 + 230 * i;
    nodes.push(node('a' + i, x, 110, 216, 96, activities[i]),
      node('e' + i, x, 256, 216, 174, artifacts[i], 'teal', 'detail'));
    if (i) edges.push(edge('a' + (i - 1), 'a' + i));
    edges.push(edge('a' + i, 'e' + i, 'BT'));
  }
  edges.push(edge('a4', 'a3', 'TT', [[1044, 77], [814, 77]], {
    dashed: true, label: 'model selection', labelAt: [929, 76],
  }));
  return diagram('methodology', 'CRISP-DM activities and pipeline evidence', 460, nodes, edges);
}

function preprocessing() {
  return diagram('preprocessing', 'Data preparation and task-specific relations', 877, [
    node('csv', 524, 50, 352, 42, ['Source CSV']),
    node('schema', 420, 110, 560, 88, ['Phase 1: CSVLoader and schema construction',
      'Undocumented EDUCATION and MARRIAGE codes to Other', 'phase1_raw.arff']),
    node('duplicate', 67, 264, 384, 76, ['Duplicate records', '35 removed (ID excluded)'], 'teal'),
    node('missing', 508, 264, 384, 76, ['Missing-value pass', 'numericMedianImputed = {}'], 'teal'),
    node('iqr', 949, 264, 384, 76, ['IQR flags; rows retained', 'phase2_outliers.json'], 'teal'),
    node('clean', 517, 396, 366, 58, ['clean.arff', '29,965 clients'], 'teal'),
    node('features', 364, 477, 672, 99, ['Phase 3: feature engineering',
      'UTILIZATION_1, AVG_UTILIZATION, PAY_RATIO, MONTHS_DELAYED', 'MAX_DELAY, BILL_TREND, RISK_TIER']),
    node('enriched', 524, 598, 352, 57, ['enriched.arff', '32 columns']),
    node('split', 48, 702, 420, 76, ['Classification: stratified 80/20 split', 'Seed 42', 'Train 23,972 / holdout 5,993'], 'purple'),
    node('kmeans', 684, 702, 284, 76, ['K-means', 'Normalized numeric subset'], 'purple'),
    node('apriori', 1004, 702, 350, 76, ['Apriori', 'Nominal intervals: clean_assoc.arff'], 'purple'),
    node('gsp', 268, 810, 424, 52, ['Phase 10: monthly item sequences for GSP'], 'orange'),
  ], [
    edge('csv', 'schema', 'BT'), edge('schema', 'missing', 'BT'),
    edge('schema', 'duplicate', 'LT', [[259,154]]), edge('schema', 'iqr', 'RT', [[1141,154]]),
    edge('duplicate', 'clean', 'BL', [[259,425]]), edge('missing', 'clean', 'BT'),
    edge('iqr', 'clean', 'BR', [[1141,425]]), edge('clean', 'features', 'BT'), edge('features', 'enriched', 'BT'),
    edge('enriched', 'split', 'LT', [[258,626.5]]), edge('enriched', 'kmeans', 'BT', [[700,679],[826,679]]),
    edge('enriched', 'apriori', 'RT', [[1179,626.5]]),
    edge('enriched', 'gsp', 'BT', [[700,679],[480,679]]),
    edge('split', 'gsp', 'BL', [[258,836]]),
  ], [{...lane('Phase 2 cleaning', 35, 215, 1330, 141), titleWidth: 210}]);
}

function classification() {
  const variants = ['baseline', 'smote', 'cost'];
  const rows = [
    ['J48', ['Bare learner'], ['FilteredClassifier', 'SMOTE'], ['CostSensitiveClassifier', '[0 1; 5 0]']],
    ['RandomForest', ['Bare learner'], ['FilteredClassifier', 'SMOTE'], ['CostSensitiveClassifier', '[0 1; 5 0]']],
    ['NaiveBayes', ['FilteredClassifier', 'Standardize'], ['FilteredClassifier', 'MultiFilter:', 'SMOTE', 'Standardize'], null],
    ['Logistic', ['FilteredClassifier', 'MultiFilter:', 'Standardize', 'NominalToBinary'],
      ['FilteredClassifier', 'MultiFilter:', 'SMOTE', 'Standardize', 'NominalToBinary'], null],
  ];
  const nodes = [
    node('train', 12, 98, 147, 70, ['Training set', '23,972 clients']),
    node('variants', 208, 98, 722, 70, ['Ten classifier variants', 'Filters are listed in execution order, before the named learner.']),
    node('cv', 1012, 96, 360, 74, ['10-fold stratified cross-validation', 'Seed 42'], 'teal'),
    node('select', 1012, 202, 360, 119, ['Maximize CV F1 for Default=Yes', 'Tie: higher CV ROC AUC', 'Remaining tie: fixed variant', 'and algorithm order'], 'teal'),
    node('winner', 1012, 357, 360, 78, ['Selected model', 'Random Forest, cost-sensitive'], 'purple'),
    node('holdout', 1012, 471, 360, 146, ['Holdout evaluation', 'Confusion matrix', 'F1 0.533 / ROC AUC 0.777', 'PR AUC 0.550', 'Threshold curves'], 'purple'),
    node('importance', 1000, 705, 188, 76, ['Permutation', 'importance'], 'orange'),
    node('runtime', 1207, 705, 170, 76, ['Runtime'], 'orange'),
  ];
  rows.forEach(([algo, ...chains], row) => chains.forEach((chain, col) => {
    const lines = chain ? [algo + ' / ' + variants[col], ...chain] : ['not run'];
    nodes.push(node('cell' + row + col, 187 + 264 * col, 190 + 153 * row, 248, 143,
      lines, chain ? ['blue','teal','purple'][col] : 'idle', chain ? 'process' : 'empty'));
  }));
  return diagram('classification-design', 'Classifier comparison, selection and holdout evaluation', 835, nodes, [
    edge('train','variants'), edge('variants','cv'), edge('cv','select','BT'), edge('select','winner','BT'),
    edge('winner','holdout','BT'), edge('holdout','importance','BT', [[1192,665],[1094,665]]),
    edge('holdout','runtime','BT', [[1192,665],[1292,665]]),
  ], [lane('Candidate design', 170, 50, 806, 760)]);
}

function clustering() {
  return diagram('clustering-anomaly', 'Cluster fitting and the published anomaly rule', 590, [
    node('input', 24, 112, 171, 106, ['Enriched relation']),
    node('subset', 224, 112, 238, 106, ['Numeric subset', 'Min-max normalized', 'Outcome excluded']),
    node('sweep', 491, 112, 255, 106, ['k = 2, 3, 4, 5, 6, 7, 8', 'WCSS and silhouette', 'Random start, seed 42'], 'teal'),
    node('fit', 775, 112, 232, 106, ['SimpleKMeans: k = 4', 'Euclidean distance', 'K-means++, seed 7'], 'teal'),
    node('personas', 1043, 78, 330, 174, ['Centroids and personas', 'Persistent delayers', 'Transactors', 'Occasional delayers', 'Revolvers, never late'], 'purple'),
    node('pca', 1043, 295, 330, 80, ['PCA: 2-D projection', 'Clients by assigned cluster'], 'purple'),
    node('distance', 741, 295, 300, 80, ['Distance r_i to own centroid'], 'orange'),
    node('strong', 714, 450, 300, 87, ['Strong-distance flag', 'r_i > mu + 2 sigma', 'Cutoff: 0.4531'], 'orange'),
    node('marginal', 44, 450, 310, 87, ['Phase 2: IQR outlier IDs', 'phase2_outliers.json'], 'orange'),
    node('and', 418, 450, 235, 87, ['AND', 'Both conditions hold'], 'orange'),
    node('published', 418, 295, 235, 80, ['Published anomalies', '749 clients (2.5%)'], 'purple'),
  ], [
    edge('input','subset'), edge('subset','sweep'), edge('sweep','fit'), edge('fit','personas'),
    edge('subset','pca','TR', [[343,63],[1386,63],[1386,335]], {label:'Normalized clients',labelAt:[704,63]}),
    edge('personas','pca','BT'), edge('fit','distance','BT'), edge('distance','strong','BT', [[891,411],[864,411]]),
    edge('strong','and','LR'), edge('marginal','and'), edge('and','published','TB'),
  ]);
}
function sequences() {
  const months = ['April','May','June','July','August','September'];
  const nodes = months.map((month, i) => node('month' + i, 26 + 227*i, 87, 208, 87,
    [month, 'Status: PAY_' + (6-i), ...(i ? ['Payment / prior bill'] : ['Status only'])]));
  nodes.push(
    node('client', 1120, 260, 250, 84, ['Per-client sequence', 'Monthly itemsets']),
    node('default', 812, 204, 250, 75, ['Default relation', 'sequences_default'], 'teal'),
    node('nondefault', 812, 320, 250, 75, ['Non-default relation', 'sequences_nondefault'], 'teal'),
    node('gsp', 558, 260, 196, 84, ['GSP', '-I 0 -S 0.10'], 'purple'),
    node('patterns', 291, 260, 208, 84, ['Patterns', 'Per-group support'], 'purple'),
    node('select', 77, 594, 336, 91, ['Fit partition only', 'Select supervised patterns'], 'teal'),
    node('features', 469, 594, 246, 91, ['Sequence features', 'Presence indicators'], 'teal'),
    node('learner', 771, 594, 237, 91, ['Classifier', 'J48 or RandomForest'], 'purple'),
    node('valid', 1064, 594, 254, 91, ['Fold validation', 'Score held-out fold'], 'purple'),
  );
  const edges = months.slice(1).map((_, i) => edge('month' + i, 'month' + (i+1)));
  edges.push(edge('month5','client','BT', [[1265,221],[1245,221]]),
    edge('client','default','LR', [[1093,302],[1093,241.5]]),
    edge('client','nondefault','LR', [[1093,302],[1093,357.5]]),
    edge('default','gsp','LR', [[781,241.5],[781,302]]),
    edge('nondefault','gsp','LR', [[781,357.5],[781,302]]), edge('gsp','patterns','LR'),
    edge('client','select','RT', [[1382,302],[1382,516],[245,516]]),
    edge('select','features'), edge('features','learner'), edge('learner','valid'));
  return diagram('sequence-construction', 'Monthly itemsets, descriptive mining and fold-local prediction', 727, nodes, edges,
    [lane('Sequence feature experiment: repeat inside each training fold', 36, 530, 1328, 176)],
    [note(25, 415, 1350, 88, ['Status items: NO_USE, PAID_FULL, REVOLVING, LATE_1, LATE_2, LATE_3PLUS',
      'May to September: compare the current payment with the preceding bill. Payment items: NONE, PARTIAL, COVERED, NO_BALANCE.'])]);
}

function weka() {
  const nodes = [], edges = [];
  function component(id, x, y, w, lines, color) {
    nodes.push(node(id, x, y, w, 76, lines, color, 'component'));
  }
  const prep = [
    ['CSVLoader', 'DataLoader.java:39'], ['Attribute / Instances', 'DataLoader.java:83,95'],
    ['DenseInstance', 'DataLoader.java:136'], ['ArffSaver', 'DataLoader.java:67'],
    ['ReplaceMissingValues', 'Preprocessor.java:60'], ['Add', 'FeatureEngineer.java:128', 'FeatureEngineer.java:145'],
    ['Remove', 'Phase5Pipeline.java:300', 'Phase6Pipeline.java:200'], ['Normalize', 'Phase6Pipeline.java:94'],
  ];
  prep.forEach((lines,i) => component('p'+i, 30, 106+86*i, 266, lines, 'blue'));
  for (const i of [0,1,2,6]) edges.push(edge('p'+i,'p'+(i+1),'BT'));
  const classify = [
    ['FilteredClassifier', 'ModelFactory.java:53'], ['MultiFilter', 'ModelFactory.java:58'],
    ['SMOTE 1.0.3', 'ModelFactory.java:43'], ['Standardize','ModelFactory.java:48'],
    ['NominalToBinary','ModelFactory.java:50'], ['CostSensitiveClassifier','ModelFactory.java:96'],
    ['CostMatrix','ModelFactory.java:99'],
  ];
  const learners = [
    ['J48','ModelFactory.java:71'], ['RandomForest','ModelFactory.java:76'],
    ['NaiveBayes','ModelFactory.java:81'], ['Logistic','ModelFactory.java:82'],
    ['Evaluation','Phase5Pipeline.java:249'], ['ThresholdCurve','Phase5Pipeline.java:485'],
    ['SerializationHelper','Phase5Pipeline.java:142'],
  ];
  classify.forEach((lines,i) => component('c'+i, 322,106+86*i, 230,lines,'teal'));
  learners.forEach((lines,i) => component('l'+i, 562,106+86*i, 223,lines,'teal'));
  edges.push(edge('c0','c1','BT'), edge('c5','c6','BT'), edge('l4','l5','BT'));
  component('km',810,106,268,['SimpleKMeans','ClusteringService.java:54'],'purple');
  component('euclid',810,192,268,['EuclideanDistance','ClusteringService.java:61'],'purple');
  component('pca',810,325,268,['PrincipalComponents','Phase6Pipeline.java:230'],'purple');
  component('subclass',810,411,268,['VariancePrincipalComponents','Phase6Pipeline.java:208'],'purple');
  edges.push(edge('km','euclid','BT'),edge('subclass','pca','TB'));
  component('ap',1103,106,268,['Apriori','AssociationService.java:181'],'orange');
  component('gsp',1098,245,282,['GeneralizedSequentialPatterns','1.0.1 / GspRunner.java:14'],'orange');
  component('runner',1103,331,268,['GspRunner','SequenceMiner.java:19'],'orange');
  edges.push(edge('runner','gsp','TB'));
  return diagram('weka-components', 'Weka classes and their project call sites', 817, nodes, edges, [
    lane('Preprocess',17,55,292,740), lane('Classify',313,55,482,740),
    lane('Cluster',800,55,289,740), lane('Associate',1093,55,292,740),
  ], [note(813,503,262,84,['PCA uses the Preprocess filter', 'on the cluster input matrix.'])]);
}

function architecture() {
  const controllers = [
    'OverviewController: /overview', 'EdaController',
    '/eda/describe, /eda/distribution', '/eda/correlation, /eda/default-by',
    '/eda/pca-2d, /eda/pca-2d/meta',
    'ClusterController', '/clusters, /clusters/{id}/customers',
    'CustomerController', '/customers, /customers/{id}',
    'RuleController: /rules, /rules/families', 'FactController: /facts',
    'InsightController', '/insights, /insights/visuals, /anomalies', 'PredictController: /predict',
    'MiningReportController: /mining-report', 'SequenceController: /sequences',
  ];
  return diagram('system-architecture', 'CreditMiner system architecture', 803, [
    node('mining',29,117,229,104,['Java 17','Weka 3.8.6','Offline mining']),
    node('programs',29,280,229,178,['TrainPipeline','Phases 1, 2, 3, 5,','6, 7 and 9','Phase10Pipeline'], 'blue'),
    node('cli',29,525,229,62,['CreditMiner CLI']),
    node('data',319,238,246,110,['backend/data/processed','ARFF, JSON, CSV'],'teal'),
    node('models',319,430,246,110,['backend/models','Serialized models','best.json'],'teal'),
    node('service',637,113,417,66,['Spring Boot 3.2.5','Artifact access and inference'],'purple'),
    node('routes',637,223,417,380,['Controllers under /api', ...controllers],'purple'),
    node('h2',615,675,230,90,['H2 in-memory demo','DemoDataInitializer'],'teal'),
    node('pg',858,675,209,90,['PostgreSQL','Dev and production'],'teal'),
    node('web',1135,374,234,78,['Next.js 14.2.18','Dashboard'],'blue'),
    node('pages',1135,503,234,198,['Page routes','/  /eda  /clusters','/customers  /rules','/insights  /predict','/pipeline  /sequences','/mining-report','/report/paper'],'blue'),
  ], [
    edge('mining','programs','BT'), edge('cli','data','RB',[[305,556],[305,380],[442,380]]),
    edge('programs','data','RL',[[287,369],[287,293]]), edge('programs','models','RL',[[287,369],[287,485]]),
    edge('data','service','RT',[[583,293],[583,96],[845.5,96]]),
    edge('models','service','RL',[[596,485],[596,146]]), edge('service','routes','BT'),
    edge('routes','web','RL',[],{label:'typed JSON',labelAt:[1094.5,391]}),
    edge('web','pages','BT'), edge('routes','h2','BT',[[845.5,636],[730,636]]),
    edge('routes','pg','BT',[[845.5,636],[962.5,636]]),
  ], [lane('Offline mining',14,55,259,728), lane('Artifact store',303,55,277,728),
    lane('API service',605,55,473,728), lane('Web dashboard',1112,55,273,728)]);
}

function dataModel() {
  return diagram('data-model', 'JPA entities and cluster identifier references', 570, [
    node('customer',65,92,300,220,['Customer','clientId','limitBal','defaultFlag','riskTier','isOutlier','isAnomaly','centroidDistance','clusterId'],'blue','entity'),
    node('cluster',550,92,300,220,['Cluster','clusterId','personaName','size','centroidJson','avgRisk','defaultRate','description'],'teal','entity'),
    node('prediction',1035,92,300,220,['PredictionLog','predictionId','ts','inputJson','predictedLabel','defaultProb','clusterId','modelUsed'],'blue','entity'),
    node('rule',309,347,300,196,['Rule','ruleId','lhs','rhs','support','confidence','lift','category'],'purple','entity'),
    node('insight',791,347,300,196,['Insight','insightId','title','discovery','evidence','recommendation','category','priority'],'orange','entity'),
  ], [
    edge('customer','cluster','RL',[],{dashed:true,label:'clusterId',labelAt:[457,186]}),
    edge('prediction','cluster','LR',[],{dashed:true,label:'clusterId',labelAt:[942,186]}),
  ]);
}
const diagrams = [methodology(), preprocessing(), classification(), clustering(), sequences(), weka(), architecture(), dataModel()];
const xml = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

function centered(box, size, options = {}) {
  const { x, y, w, h, lines } = box;
  const spacing = size * 1.3;
  if (lines.length * spacing + 12 > h || lines.some(line => line.length * 0.56 * size + 16 > w)) {
    throw new Error('Text does not fit ' + w + ' x ' + h + ': ' + lines.join(' / '));
  }
  const cx = x + w / 2;
  const first = y + h / 2 - (lines.length - 1) * spacing / 2 + size * 0.34;
  const spans = lines.map((line, i) => {
    const bold = options.bold && i === 0 ? ' font-weight="700"' : '';
    return '<tspan x="' + cx + '" y="' + (first + i * spacing).toFixed(2) + '"' + bold + '>' + xml(line) + '</tspan>';
  });
  return '<text text-anchor="middle" font-size="' + size + '" fill="' + (options.color || '#1F2937') + '">' + spans.join('') + '</text>';
}

function port(n, side) {
  const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
  return { L: [n.x,cy], R: [n.x+n.w,cy], T: [cx,n.y], B: [cx,n.y+n.h] }[side];
}
function intersects(a, b) {
  return Math.min(a.x+a.w,b.x+b.w) - Math.max(a.x,b.x) > 6 &&
    Math.min(a.y+a.h,b.y+b.h) - Math.max(a.y,b.y) > 6;
}
function build(d) {
  const byId = new Map();
  for (const n of d.nodes) {
    if (byId.has(n.id) || n.w < 120 || n.x < 0 || n.y < 0 || n.x+n.w > width || n.y+n.h > d.height) {
      throw new Error('Invalid node: ' + n.id);
    }
    for (const other of byId.values()) {
      if (intersects(n, other)) throw new Error('Node overlap: ' + other.id + ', ' + n.id);
    }
    byId.set(n.id,n);
  }
  const svg = ['<svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="1400" height="' + d.height +
    '" viewBox="0 0 1400 ' + d.height + '" font-family="Inter, Segoe UI, Arial, sans-serif">',
    '<title>' + xml(d.title) + '</title>', '<rect width="1400" height="' + d.height + '" fill="white"/>',
    '<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#6B7280"/></marker></defs>',
    centered({x:0,y:3,w:width,h:43,lines:[d.title]},20,{bold:true})];
  for (const g of d.lanes) {
    svg.push('<rect x="' + g.x + '" y="' + g.y + '" width="' + g.w + '" height="' + g.h + '" rx="10" fill="white" stroke="#9CA3AF"/>',
      centered({...g,w:g.titleWidth ?? g.w,h:42,lines:[g.title]},20,{bold:true}));
  }
  for (const e of d.edges) {
    if (!byId.has(e.from) || !byId.has(e.to)) throw new Error('Unknown endpoint: ' + e.from + ' -> ' + e.to);
    const points = [port(byId.get(e.from),e.side[0]), ...e.via, port(byId.get(e.to),e.side[1])];
    svg.push('<polyline class="edge" points="' + points.map(p=>p.join(',')).join(' ') +
      '" fill="none" stroke="#6B7280" stroke-width="2"' + (e.dashed ? ' stroke-dasharray="7 5"' : '') + ' marker-end="url(#arrow)"/>');
    if (e.label) {
      const [cx,cy] = e.labelAt, w = Math.ceil(e.label.length * 0.56 * 14) + 16;
      const box = {x:cx-w/2, y:cy-16, w, h:32, lines:[e.label]};
      svg.push('<rect x="' + box.x + '" y="' + box.y + '" width="' + w + '" height="32" rx="5" fill="white"/>',
        centered(box,14,{color:'#6B7280'}));
    }
  }
  for (const n of d.nodes) {
    const small = n.kind === 'detail' || n.kind === 'empty';
    svg.push('<g class="node" id="' + xml(n.id) + '"><rect x="' + n.x + '" y="' + n.y +
      '" width="' + n.w + '" height="' + n.h + '" rx="9" fill="' + n.fill + '" stroke="' + n.stroke +
      '" stroke-width="1.6"' + (n.kind === 'empty' ? ' stroke-dasharray="4 4"' : '') + '/>',
      centered(n,small ? 14 : 16,{bold:!small,color:n.kind === 'empty' ? '#6B7280' : '#1F2937'}), '</g>');
  }
  for (const n of d.notes) svg.push(centered(n,14,{color:'#6B7280'}));
  svg.push('</svg>');
  const output = svg.join('\n') + '\n';
  if (/[^\x00-\x7f]/.test(output)) throw new Error('Non-ASCII SVG');
  return output;
}

try {
  const outputs = diagrams.map(d => {
    try { return build(d); } catch (error) { throw new Error(d.name + ': ' + error.message); }
  });
  mkdirSync(out,{recursive:true});
  diagrams.forEach((d,i) => {
    writeFileSync(resolve(out,d.name + '.svg'),outputs[i]);
    console.log(d.name + '.svg ' + width + ' x ' + d.height + ', ' + d.nodes.length + ' nodes, ' + d.edges.length + ' edges');
  });
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
