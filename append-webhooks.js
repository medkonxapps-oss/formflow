const fs = require('fs');
const content = `

function WebhooksTab() {
  const [webhooks, setWebhooks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState("")
  const [url, setUrl] = useState("")
  const { addToast } = useToast()

  useEffect(() => {
    load()
  }, [])

  const load = async () => {
    const data = await getWebhooks()
    setWebhooks(data)
    setLoading(false)
  }

  const handleCreate = async () => {
    if (!name.trim() || !url.trim()) return
    setCreating(true)
    try {
      await createWebhook({ name, url })
      setName("")
      setUrl("")
      addToast({ type: "success", title: "Webhook created" })
      await load()
    } catch (err: any) {
      addToast({ type: "error", title: err.message || "Couldn't create webhook" })
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return
    try {
      await deleteWebhook(id)
      addToast({ type: "success", title: "Webhook deleted" })
      await load()
    } catch (err) {
      addToast({ type: "error", title: "Couldn't delete webhook" })
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="text-[14px] font-semibold text-foreground">Add New Webhook</h3>
            <p className="text-[12.5px] text-muted-foreground">Receive real-time form submission data on your server.</p>
          </div>
          <div className="flex items-start gap-2">
            <div className="flex-1 space-y-2">
              <Input placeholder="e.g. Production Endpoint" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="flex-[2] space-y-2">
              <Input placeholder="https://api.yourdomain.com/webhooks/formflow" value={url} onChange={(e) => setUrl(e.target.value)} />
            </div>
            <Button disabled={creating || !name || !url} onClick={handleCreate} className="shrink-0 gap-1 mt-0">
              {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              Create
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {loading ? (
          <div className="flex justify-center p-8"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
        ) : webhooks.length === 0 ? (
          <div className="text-center p-8 border border-border border-dashed rounded-lg text-muted-foreground text-[13px]">
            No webhooks configured yet.
          </div>
        ) : (
          webhooks.map((wh) => (
            <Card key={wh.id} className="overflow-hidden">
              <div className="p-4 flex items-center justify-between border-b border-border/50 bg-muted/20">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-success"></span>
                    <p className="text-[14px] font-medium text-foreground">{wh.name}</p>
                  </div>
                  <p className="text-[12px] text-muted-foreground font-mono">{wh.url}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(wh.id)}>
                    <Trash2 className="w-4 h-4 text-muted-foreground hover:text-danger" />
                  </Button>
                </div>
              </div>
              <div className="p-4 bg-muted/10 text-[12px] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground font-medium">Signing Secret (HMAC SHA-256)</span>
                  <code className="text-foreground bg-background px-2 py-1 rounded border border-border">{wh.secret}</code>
                </div>
                {wh.deliveries?.length > 0 && (
                  <div className="pt-3 border-t border-border/50">
                    <span className="text-muted-foreground mb-2 block font-medium">Recent Deliveries</span>
                    <div className="space-y-1.5">
                      {wh.deliveries.map((del: any) => (
                        <div key={del.id} className="flex justify-between items-center bg-background border border-border px-3 py-2 rounded">
                          <span className="font-mono text-[11px] text-foreground">{new Date(del.createdAt).toLocaleString()}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground text-[11px]">{del.duration}ms</span>
                            <span className={\`text-[11px] px-1.5 py-0.5 rounded font-medium \${del.success ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}\`}>
                              {del.statusCode || "ERR"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
`;
fs.appendFileSync('src/app/(dashboard)/settings/page.tsx', content);
console.log('Appended WebhooksTab');
