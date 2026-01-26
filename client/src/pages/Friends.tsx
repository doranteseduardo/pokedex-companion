import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, UserPlus, Check, X, Search, Loader2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Friendship, User } from "@shared/schema";

export default function Friends() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<{ id: number; username: string; profileImageUrl?: string | null }[]>([]);

  const { data: friends = [] } = useQuery<(Friendship & { friend?: User })[]>({
    queryKey: ["/api/friends"],
  });

  const { data: pending = [] } = useQuery<(Friendship & { user?: User })[]>({
    queryKey: ["/api/friends/pending"],
  });

  const addFriendMutation = useMutation({
    mutationFn: (friendId: number) => apiRequest("POST", "/api/friends", { friendId }),
    onSuccess: () => {
      toast({ title: "Friend request sent" });
      setSearchResults([]);
      setSearchQuery("");
    },
  });

  const acceptMutation = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/friends/${id}/accept`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/pending"] });
      toast({ title: "Friend request accepted" });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/friends/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends/pending"] });
    },
  });

  const searchUsers = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(`/api/users/search?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      setSearchResults(data);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter mb-2" data-testid="text-friends-title">
          Friends
        </h1>
        <p className="text-muted-foreground text-sm">
          Connect with other trainers and challenge them to games
        </p>
      </div>

      <Tabs defaultValue="friends" className="w-full">
        <TabsList className="grid grid-cols-3 w-full mb-6">
          <TabsTrigger value="friends" className="flex items-center gap-2" data-testid="tab-friends">
            <Users className="w-4 h-4" />
            <span>Friends ({friends.length})</span>
          </TabsTrigger>
          <TabsTrigger value="pending" className="flex items-center gap-2" data-testid="tab-pending">
            <Badge variant="secondary" className="px-2">{pending.length}</Badge>
            <span>Requests</span>
          </TabsTrigger>
          <TabsTrigger value="add" className="flex items-center gap-2" data-testid="tab-add">
            <UserPlus className="w-4 h-4" />
            <span>Add</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="friends">
          {friends.length === 0 ? (
            <Card className="p-8 text-center">
              <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No friends yet. Add some trainers to your friend list!</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {friends.map((f) => (
                <Card key={f.id} className="p-4">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={f.friend?.profileImageUrl || undefined} />
                      <AvatarFallback>{f.friend?.username?.[0]?.toUpperCase() || "?"}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium">{f.friend?.username}</p>
                      <p className="text-xs text-muted-foreground">Trainer</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="pending">
          {pending.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No pending friend requests</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {pending.map((r) => (
                <Card key={r.id} className="p-4">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={r.user?.profileImageUrl || undefined} />
                      <AvatarFallback>{r.user?.username?.[0]?.toUpperCase() || "?"}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium">{r.user?.username}</p>
                      <p className="text-xs text-muted-foreground">Wants to be your friend</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="icon" onClick={() => acceptMutation.mutate(r.id)} data-testid={`button-accept-${r.id}`}>
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="outline" onClick={() => rejectMutation.mutate(r.id)} data-testid={`button-reject-${r.id}`}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="add">
          <Card className="p-6">
            <div className="flex gap-2 mb-4">
              <Input
                placeholder="Search by username..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && searchUsers()}
                data-testid="input-search-username"
              />
              <Button onClick={searchUsers} disabled={isSearching} data-testid="button-search">
                {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              </Button>
            </div>
            {searchResults.length > 0 && (
              <div className="space-y-3">
                {searchResults.map((u) => (
                  <div key={u.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <Avatar>
                      <AvatarImage src={u.profileImageUrl || undefined} />
                      <AvatarFallback>{u.username[0].toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium">{u.username}</p>
                    </div>
                    <Button 
                      size="sm" 
                      onClick={() => addFriendMutation.mutate(u.id)}
                      disabled={addFriendMutation.isPending}
                      data-testid={`button-add-friend-${u.id}`}
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Add
                    </Button>
                  </div>
                ))}
              </div>
            )}
            {searchResults.length === 0 && searchQuery && !isSearching && (
              <p className="text-center text-muted-foreground text-sm">No users found</p>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
