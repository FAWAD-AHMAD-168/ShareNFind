"use client";

import { useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, MoreHorizontal, Pencil, Plus, Tag, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { FormInput } from "@/components/shared/form-input";
import { FormSelect } from "@/components/shared/form-select";
import { FormTextarea } from "@/components/shared/form-textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const statusOptions = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

const categories = [
  { id: 1, name: "Electronics", items: 24, status: "Active" },
  { id: 2, name: "Books", items: 12, status: "Active" },
  { id: 3, name: "Tools", items: 0, status: "Inactive" },
];

const categorySchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  limit: z.number("Enter a limit").positive("Limit must be more than 0"),
  status: z.string().min(1, "Choose a status"),
  description: z.string().min(10, "Description must be at least 10 characters"),
});

type CategoryValues = z.infer<typeof categorySchema>;

// Fake request. Replace this with your real API call later.
const wait = () => new Promise((resolve) => setTimeout(resolve, 1500));

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function TestPage() {
  const [otp, setOtp] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", email: "", password: "", status: "", description: "" },
  });

  async function onSubmit(values: CategoryValues) {
    await wait();
    toast.success(`${values.name} saved`);
    reset();
  }

  async function handleDelete() {
    setIsDeleting(true);
    await wait();
    setIsDeleting(false);
    setIsDeleteOpen(false);
    toast.success("Category deleted");
  }

  async function handleRetry() {
    setIsRetrying(true);
    await wait();
    setIsRetrying(false);
    toast.error("Still couldn't load the categories");
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl space-y-10 p-10">
      <h1 className="text-2xl font-bold">Admin UI test page</h1>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Default</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
          <Button disabled>Disabled</Button>
          <Button isLoading>Loading</Button>
        </div>
      </Section>

      <Section title="Toasts">
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => toast.success("Category saved")}>
            Success
          </Button>
          <Button variant="outline" onClick={() => toast.info("New listing to review")}>
            Info
          </Button>
          <Button variant="outline" onClick={() => toast.warning("This category is empty")}>
            Warning
          </Button>
          <Button variant="outline" onClick={() => toast.error("Couldn't save category")}>
            Error
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast("Category hidden", {
                action: { label: "Undo", onClick: () => toast.success("Category restored") },
              })
            }
          >
            With button
          </Button>
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap gap-3">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="highlight">Lost</Badge>
          <Badge variant="success">Found</Badge>
          <Badge variant="warning">Pending</Badge>
          <Badge variant="destructive">Rejected</Badge>
          <Badge variant="outline">Outline</Badge>
        </div>
      </Section>

      <Section title="Form (React Hook Form + Zod)">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-md space-y-5">
          <FormInput control={control} name="name" label="Category name" placeholder="e.g. Electronics" icon={<Tag />} />
          <FormInput
            control={control}
            name="email"
            label="Contact email"
            type="email"
            placeholder="admin@example.com"
            icon={<Mail />}
          />
          <FormInput
            control={control}
            name="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            description="Use at least 8 characters"
          />
          <FormInput control={control} name="limit" label="Item limit" type="number" placeholder="0" />
          <FormSelect
            control={control}
            name="status"
            label="Status"
            placeholder="Choose a status"
            options={statusOptions}
          />
          <FormTextarea
            control={control}
            name="description"
            label="Description"
            placeholder="Describe this category"
          />
          <Button type="submit" isLoading={isSubmitting} className="w-full">
            {isSubmitting ? "Saving..." : "Save category"}
          </Button>
        </form>
      </Section>

      <Section title="Switch, checkbox and radio">
        <div className="flex items-center gap-2">
          <Switch id="switch-active" defaultChecked />
          <Label htmlFor="switch-active">Category is active</Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="check-featured" defaultChecked />
          <Label htmlFor="check-featured">Show on home page</Label>
        </div>
        <RadioGroup defaultValue="all" aria-label="Who can see this category">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="all" id="radio-all" />
            <Label htmlFor="radio-all">Everyone</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="members" id="radio-members" />
            <Label htmlFor="radio-members">Members only</Label>
          </div>
        </RadioGroup>
      </Section>

      <Section title="OTP">
        <InputOTP maxLength={6} value={otp} onChange={setOtp} aria-label="Verification code">
          <InputOTPGroup>
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <InputOTPSlot key={index} index={index} />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </Section>

      <Section title="Tabs">
        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="inactive">Inactive</TabsTrigger>
          </TabsList>
          <TabsContent value="all">All categories</TabsContent>
          <TabsContent value="active">Active categories</TabsContent>
          <TabsContent value="inactive">Inactive categories</TabsContent>
        </Tabs>
      </Section>

      <Section title="Table with dropdown menu">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell className="font-medium">{category.name}</TableCell>
                <TableCell>{category.items}</TableCell>
                <TableCell>
                  <Badge variant={category.status === "Active" ? "success" : "secondary"}>{category.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${category.name}`} />}
                    >
                      <MoreHorizontal />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-36">
                      <DropdownMenuItem onClick={() => setIsDialogOpen(true)}>
                        <Pencil /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onClick={() => setIsDeleteOpen(true)}>
                        <Trash2 /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>

      <Section title="Dialogs and tooltip">
        <div className="flex flex-wrap gap-3">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={<Button variant="outline" />}>Open dialog</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit category</DialogTitle>
                <DialogDescription>The edit form will go here.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>Close</DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button variant="destructive" onClick={() => setIsDeleteOpen(true)}>
            Delete category
          </Button>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger render={<Button variant="secondary" />}>Hover me</TooltipTrigger>
              <TooltipContent>Tooltip text</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <ConfirmDialog
          open={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          title="Delete this category?"
          description="It will be permanently deleted. You can't undo this."
          confirmText="Delete"
          loadingText="Deleting..."
          variant="destructive"
          isLoading={isDeleting}
          onConfirm={handleDelete}
        />
      </Section>

      <Section title="Card, avatar and separator">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Total categories</CardTitle>
            <CardDescription>Across the whole app</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-3xl font-bold text-primary">3</p>
            <Separator />
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback>AD</AvatarFallback>
              </Avatar>
              <p className="text-sm text-muted-foreground">Managed by Admin</p>
            </div>
          </CardContent>
        </Card>
      </Section>

      <Section title="Loading">
        <Spinner className="size-6 text-primary" />
        <div className="max-w-md space-y-3">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </Section>

      <Section title="Empty and error states">
        <EmptyState
          className="border"
          title="No categories yet"
          description="Add your first category to organize listings."
          icon={Tag}
          action={
            <Button onClick={() => toast.info("Add category clicked")}>
              <Plus /> Add category
            </Button>
          }
        />
        <ErrorState
          className="border"
          title="Couldn't load categories"
          description="Check your internet connection and try again."
          onRetry={handleRetry}
          isRetrying={isRetrying}
        />
      </Section>
    </main>
  );
}