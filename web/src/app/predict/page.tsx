import { PageHeader } from "@/components/ui/page-header";
import { Header } from "@/components/layout/Header";
import { PredictForm } from "@/components/features/PredictForm";

export default function PredictPage() {
  return (
    <div className="flex flex-col">
      <Header />
      <div className="min-w-0 flex-1 p-4 pt-3 sm:p-5 sm:pt-4">
        <PageHeader title="Default Prediction" />
        <PredictForm />
      </div>
    </div>
  );
}
