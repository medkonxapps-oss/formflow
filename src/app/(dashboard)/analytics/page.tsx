import AnalyticsClient from "./analytics-client"
import { getOverviewMetrics } from "@/actions/analytics"

export const metadata = {
  title: "Analytics | FormFlow",
}

export default async function AnalyticsPage() {
  const initialOverview = await getOverviewMetrics()
  return <AnalyticsClient initialOverview={initialOverview} />
}
