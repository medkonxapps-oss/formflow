import AnalyticsClient from "./analytics-client"
import { getAnalytics } from "@/actions/submissions"

export const metadata = {
  title: "Analytics | FormFlow",
}

export default async function AnalyticsPage() {
  const analyticsData = await getAnalytics()
  return <AnalyticsClient analyticsData={analyticsData} />
}
