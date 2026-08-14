"use client"

import { useState, useEffect } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { getOverviewMetrics, getFormsMetrics, getPagesMetrics, getAutomationsMetrics, getIntegrationsMetrics } from "@/actions/analytics"

import { OverviewTab } from "./tabs/overview-tab"
import { FormsTab } from "./tabs/forms-tab"
import { PagesTab } from "./tabs/pages-tab"
import { AutomationsTab } from "./tabs/automations-tab"
import { IntegrationsTab } from "./tabs/integrations-tab"

export default function AnalyticsClient({ initialOverview }: { initialOverview: any }) {
  const [period, setPeriod] = useState("30")
  const [activeTab, setActiveTab] = useState("overview")
  const [isPending, setIsPending] = useState(false)

  // Caches for the different tabs
  const [dataCache, setDataCache] = useState<Record<string, Record<string, any>>>({
    overview: { "30": initialOverview },
    forms: {},
    pages: {},
    automations: {},
    integrations: {},
  })

  useEffect(() => {
    async function loadData() {
      // Check cache
      if (dataCache[activeTab]?.[period]) {
        return
      }

      setIsPending(true)
      const days = parseInt(period)
      let data = null

      try {
        if (activeTab === "overview") data = await getOverviewMetrics(days)
        else if (activeTab === "forms") data = await getFormsMetrics(days)
        else if (activeTab === "pages") data = await getPagesMetrics(days)
        else if (activeTab === "automations") data = await getAutomationsMetrics(days)
        else if (activeTab === "integrations") data = await getIntegrationsMetrics(days)

        setDataCache(prev => ({
          ...prev,
          [activeTab]: {
            ...prev[activeTab],
            [period]: data
          }
        }))
      } catch (error) {
        console.error("Failed to load analytics data", error)
      } finally {
        setIsPending(false)
      }
    }

    loadData()
  }, [activeTab, period, dataCache])

  const currentData = dataCache[activeTab]?.[period]

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-foreground">Analytics</h1>
          <p className="text-[13px] text-muted-foreground mt-0.5">
            Monitor app-wide performance and metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[140px] h-9">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-6 w-full sm:w-auto overflow-x-auto justify-start border-b border-border/50 rounded-none bg-transparent p-0 h-auto">
          <TabsTrigger 
            value="overview" 
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-2"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger 
            value="forms" 
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-2"
          >
            Forms
          </TabsTrigger>
          <TabsTrigger 
            value="pages" 
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-2"
          >
            Pages
          </TabsTrigger>
          <TabsTrigger 
            value="automations" 
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-2"
          >
            Automations
          </TabsTrigger>
          <TabsTrigger 
            value="integrations" 
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-2"
          >
            Integrations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-0 outline-none">
          <OverviewTab data={currentData} isPending={isPending} period={period} />
        </TabsContent>
        <TabsContent value="forms" className="mt-0 outline-none">
          <FormsTab data={currentData} isPending={isPending} period={period} />
        </TabsContent>
        <TabsContent value="pages" className="mt-0 outline-none">
          <PagesTab data={currentData} isPending={isPending} />
        </TabsContent>
        <TabsContent value="automations" className="mt-0 outline-none">
          <AutomationsTab data={currentData} isPending={isPending} period={period} />
        </TabsContent>
        <TabsContent value="integrations" className="mt-0 outline-none">
          <IntegrationsTab data={currentData} isPending={isPending} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
