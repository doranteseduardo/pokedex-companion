import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema, type InsertUser } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useState } from "react";
import { useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AuthPage() {
  const { user, login, register, isLoggingIn, isRegistering } = useAuth();
  const [, setLocation] = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const { toast } = useToast();

  if (user) {
    setLocation("/");
    return null;
  }

  const form = useForm<InsertUser>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      username: "",
      password: "",
      firstName: "",
      lastName: "",
    },
  });

  async function onSubmit(data: InsertUser) {
    try {
      if (isLogin) {
        await login(data);
      } else {
        await register(data);
      }
    } catch (error: any) {
      const message = error?.message || "Authentication failed";
      // Check for specific error messages
      if (message.includes("Username already exists")) {
        toast({ title: "Username already taken", description: "Please choose a different username", variant: "destructive" });
      } else if (message.includes("401") || message.includes("Invalid")) {
        toast({ title: "Invalid credentials", description: "Please check your username and password", variant: "destructive" });
      } else {
        toast({ title: isLogin ? "Login failed" : "Registration failed", description: message, variant: "destructive" });
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
      <Card className="w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden border-none">
        <CardHeader className="bg-primary p-8 text-white text-center">
          <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">
            PokéDex Trainer
          </CardTitle>
          <p className="text-white/80 font-medium">
            {isLogin ? "Sign in to your account" : "Register as a new trainer"}
          </p>
        </CardHeader>
        <CardContent className="p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="uppercase text-[10px] font-bold tracking-widest text-muted-foreground">Username</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-12 rounded-xl" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="uppercase text-[10px] font-bold tracking-widest text-muted-foreground">Password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} className="h-12 rounded-xl" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {!isLogin && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="uppercase text-[10px] font-bold tracking-widest text-muted-foreground">First Name</FormLabel>
                          <FormControl>
                            <Input {...field} value={field.value || ""} className="h-12 rounded-xl" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="uppercase text-[10px] font-bold tracking-widest text-muted-foreground">Last Name</FormLabel>
                          <FormControl>
                            <Input {...field} value={field.value || ""} className="h-12 rounded-xl" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </>
              )}
              <Button 
                type="submit" 
                className="w-full h-12 rounded-xl font-bold uppercase tracking-widest mt-6"
                disabled={isLoggingIn || isRegistering}
              >
                {(isLoggingIn || isRegistering) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLogin ? "Login" : "Register"}
              </Button>
            </form>
          </Form>
          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm font-medium text-primary hover:underline"
            >
              {isLogin ? "Need an account? Register" : "Already have an account? Login"}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
