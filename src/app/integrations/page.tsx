import IntegrationCenter from "@/components/integration-center";
import { readIntegrationState } from "@/lib/integration-store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ticketing Integration · EventOps AI" };

export default async function IntegrationsPage() {
  return <IntegrationCenter initialState={await readIntegrationState()} />;
}
