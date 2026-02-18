import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { RefreshCw, Trash2, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface HistoryItem {
  id: string;
  original_image_url: string;
  result_image_url: string;
  instruction: string;
  created_at: string;
  parent_id: string | null;
}

interface HistoryPanelProps {
  onContinue: (imageUrl: string) => void;
}

const HistoryPanel = ({ onContinue }: HistoryPanelProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("recolor_history")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      console.error(error);
    } else {
      setItems(data as HistoryItem[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchHistory();
  }, [user]);

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("recolor_history").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: "Failed to delete.", variant: "destructive" });
    } else {
      setItems((prev) => prev.filter((i) => i.id !== id));
    }
  };

  if (!user) return null;

  return (
    <section id="history" className="py-20 px-6 border-t border-border">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-display font-bold text-gold-gradient">
              Forge History
            </h2>
            <p className="text-muted-foreground mt-1">
              Your previously recolored miniatures
            </p>
          </div>
          <button
            onClick={fetchHistory}
            className="text-muted-foreground hover:text-foreground p-2 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading history...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground">No recolored miniatures yet. Start reforging above!</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-card border border-border rounded-lg overflow-hidden group hover:border-gold-dim transition-colors"
              >
                <div className="grid grid-cols-2 gap-px bg-border">
                  <img
                    src={item.original_image_url}
                    alt="Original"
                    className="w-full h-36 object-cover bg-muted"
                  />
                  <img
                    src={item.result_image_url}
                    alt="Recolored"
                    className="w-full h-36 object-cover bg-muted"
                  />
                </div>
                <div className="p-4">
                  <p className="text-sm text-foreground line-clamp-2 mb-2">
                    "{item.instruction}"
                  </p>
                  <p className="text-xs text-muted-foreground mb-3">
                    {new Date(item.created_at).toLocaleDateString()}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onContinue(item.result_image_url)}
                      className="flex-1 flex items-center justify-center gap-1.5 text-xs bg-muted text-foreground py-2 rounded-md hover:bg-accent transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Continue Recoloring
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-muted-foreground hover:text-destructive p-2 rounded-md hover:bg-muted transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default HistoryPanel;
