import SourceLibrary from "@/components/source-library";
import { policyChunks } from "@/lib/policies";

export const metadata = { title: "Approved Sources · EventOps AI" };

export default function SourcesPage() {
  return <SourceLibrary chunks={policyChunks} />;
}
