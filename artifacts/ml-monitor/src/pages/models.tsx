import { useState } from "react";
import { Layout } from "@/components/layout";
import { GithubImportModal } from "@/components/github-import-modal";
import { ModelDetailSheet } from "@/components/model-detail-sheet";
import { useListModels, useCreateModel, useDeleteModel, getListModelsQueryKey, getListFeaturesQueryKey, useListFeatures } from "@workspace/api-client-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Users, Clock, Loader2, ChevronRight, Trash2, Shapes } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STATUS_COLOR: Record<string, string> = {
  active: "bg-green-500/10 text-green-400 border-green-500/20",
  degraded: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  rolled_back: "bg-red-500/10 text-red-400 border-red-500/20",
  shadow: "bg-blue-500/10 text-blue-400 border-blue-500/20",
};

export default function ModelsPage() {
  const { data: models, isLoading } = useListModels();
  const [open, setOpen] = useState(false);
  const [selectedModelId, setSelectedModelId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [version, setVersion] = useState("");
  const [description, setDescription] = useState("");
  const [dailyUsers, setDailyUsers] = useState("0");
  const queryClient = useQueryClient();
  const { toast } = useToast();

const { data: features } = useListFeatures({});
  const deleteModel = useDeleteModel({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListModelsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListFeaturesQueryKey() });
        toast({ title: "Model deleted", description: "The model and all its metrics were removed." });
      },
      onError: (err: any) => {
        toast({ title: "Failed to delete model", description: err?.message ?? "Please try again.", variant: "destructive" });
      },
    },
  });

  const handleDelete = (id: number, modelName: string) => {
    deleteModel.mutate({ modelId: id });
    toast({ title: "Deleting model", description: `Removing ${modelName} and its data…` });
  };

  const createModel = useCreateModel({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListModelsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListFeaturesQueryKey() });
        setOpen(false);
        setName(""); setVersion(""); setDescription(""); setDailyUsers("0");
        toast({ title: "Model registered", description: "Default features have been auto-imported for health monitoring." });
      },
    },
  });

  const handleCreate = () => {
    if (!name || !version) return;
    createModel.mutate({ data: { name, version, description: description || undefined, dailyUsers: parseInt(dailyUsers) || 0 } });
  };

  const featuresByModel = (modelId: number) =>
    features?.filter(f => f.modelId === modelId).map(f => f.featureName) ?? [];

  return (
    <Layout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Model Registry</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Click any model for full health report.</p>
          </div>
          <div className="flex gap-2">
            <GithubImportModal />
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2 h-9"><Plus className="h-4 w-4" /> Register Model</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-sm bg-card border-border">
                <DialogHeader>
                  <DialogTitle className="text-base">Register Model Version</DialogTitle>
                </DialogHeader>
                <div className="space-y-3 pt-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Model name</Label>
                    <Input value={name} onChange={e => setName(e.target.value)} placeholder="fraud-detector" className="h-9 font-mono text-sm" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Version</Label>
                    <Input value={version} onChange={e => setVersion(e.target.value)} placeholder="v2.4.1" className="h-9 font-mono text-sm" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Description</Label>
                    <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional" className="h-9 text-sm" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Daily users</Label>
                    <Input value={dailyUsers} onChange={e => setDailyUsers(e.target.value)} type="number" className="h-9 font-mono text-sm" />
                  </div>
                  <Button onClick={handleCreate} disabled={createModel.isPending || !name || !version} className="w-full h-9">
                    {createModel.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Register
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {isLoading && [1, 2, 3].map(i => (
            <div key={i} className="h-44 bg-card border border-border rounded-xl animate-pulse" />
          ))}
{models?.map(model => {
            const modelFeatures = featuresByModel(model.id);
            return (
            <div
              key={model.id}
              onClick={() => setSelectedModelId(model.id)}
              className="bg-card border border-border rounded-xl p-5 space-y-4 hover:border-primary/40 hover:bg-muted/10 transition-all text-left group w-full cursor-pointer relative"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate">{model.name}</div>
                  <div className="text-xs text-muted-foreground font-mono mt-0.5">{model.version}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`text-[10px] font-medium px-2 py-1 rounded-full border font-mono uppercase tracking-wide ${STATUS_COLOR[model.status] ?? "bg-muted text-muted-foreground border-border"}`}>
                    {model.status.replace("_", " ")}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
              {model.description && (
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{model.description}</p>
              )}
              {modelFeatures.length > 0 && (
                <div className="flex items-start gap-2">
                  <Shapes className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                  <div className="flex flex-wrap gap-1">
                    {modelFeatures.slice(0, 6).map(feature => (
                      <span key={feature} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted/60 border border-border text-muted-foreground">
                        {feature}
                      </span>
                    ))}
                    {modelFeatures.length > 6 && (
                      <span className="text-[10px] text-muted-foreground font-mono py-0.5">+{modelFeatures.length - 6} more</span>
                    )}
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" />
                    {model.dailyUsers.toLocaleString()} / day
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    {format(new Date(model.deployedAt), "MMM d, yyyy")}
                  </span>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button
                      onClick={e => e.stopPropagation()}
                      title="Delete model"
                      className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="bg-card border-border">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete {model.name}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete the model and all its drift, latency, alert, feature, and baseline data. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="h-9">Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={e => { e.stopPropagation(); handleDelete(model.id, model.name); }}
                        className="h-9 bg-red-500 hover:bg-red-600 text-white"
                      >
                        Delete model
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
            );
          })}
        </div>
      </div>

      <ModelDetailSheet
        modelId={selectedModelId}
        onClose={() => setSelectedModelId(null)}
      />
    </Layout>
  );
}
