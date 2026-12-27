"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Eye, EyeOff, PackageOpen, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const buttonVariants = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const;
const badgeVariants = ["default", "secondary", "highlight", "success", "warning", "destructive", "outline"] as const;

// Every form control is shown in these three states
const states = [
  { name: "Default", invalid: false, disabled: false },
  { name: "Error", invalid: true, disabled: false },
  { name: "Disabled", invalid: false, disabled: true },
];

const categories = [
  { label: "Electronics", value: "electronics" },
  { label: "Books", value: "books" },
  { label: "Tools", value: "tools" },
];

const items = [
  { id: 1, name: "Electric drill", category: "Tools", status: "Found" },
  { id: 2, name: "Black wallet", category: "Accessories", status: "Lost" },
];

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
  const [showPassword, setShowPassword] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsDialogOpen(false);
    toast.success("Listing updated");
  }

  async function handleDelete() {
    setIsDeleting(true);
    // Fake wait. Replace this with your real API call later.
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsDeleting(false);
    setIsAlertOpen(false);
    toast.success("Listing deleted");
  }

  return (
    <main className="min-h-screen max-w-2xl space-y-10 p-10">
      <Section title="Button">
        <div className="flex flex-wrap gap-3">
          {buttonVariants.map((variant) => (
            <Button key={variant} variant={variant} className="capitalize">
              {variant}
            </Button>
          ))}
        </div>
      </Section>

      <Section title="Toast">
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => toast.success("Listing saved")}>
            Success
          </Button>
          <Button variant="outline" onClick={() => toast.info("New request received")}>
            Info
          </Button>
          <Button variant="outline" onClick={() => toast.warning("Your listing expires soon")}>
            Warning
          </Button>
          <Button variant="outline" onClick={() => toast.error("Something went wrong")}>
            Error
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast("Listing removed", { action: { label: "Undo", onClick: () => toast("Listing restored") } })
            }
          >
            With undo
          </Button>
        </div>
      </Section>

      <Section title="Badge">
        <div className="flex flex-wrap gap-3">
          {badgeVariants.map((variant) => (
            <Badge key={variant} variant={variant} className="capitalize">
              {variant}
            </Badge>
          ))}
        </div>
      </Section>

      <Section title="Input">
        {states.map(({ name, invalid, disabled }) => (
          <div key={name} className="space-y-2">
            <Label htmlFor={`input-${name}`}>{name}</Label>
            <Input id={`input-${name}`} placeholder="Item name" aria-invalid={invalid} disabled={disabled} />
            {invalid && <p className="text-sm text-destructive">Item name is required</p>}
          </div>
        ))}
        <div className="space-y-2">
          <Label htmlFor="input-file">File</Label>
          <Input id="input-file" type="file" />
        </div>
      </Section>

      <Section title="Textarea">
        {states.map(({ name, invalid, disabled }) => (
          <div key={name} className="space-y-2">
            <Label htmlFor={`textarea-${name}`}>{name}</Label>
            <Textarea
              id={`textarea-${name}`}
              placeholder="Describe your item"
              aria-invalid={invalid}
              disabled={disabled}
            />
            {invalid && <p className="text-sm text-destructive">Description is required</p>}
          </div>
        ))}
      </Section>

      <Section title="Select">
        {states.map(({ name, invalid, disabled }) => (
          <div key={name} className="space-y-2">
            <Label htmlFor={`select-${name}`}>{name}</Label>
            <Select items={categories} disabled={disabled}>
              <SelectTrigger id={`select-${name}`} aria-invalid={invalid}>
                <SelectValue placeholder="Choose a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {categories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            {invalid && <p className="text-sm text-destructive">Category is required</p>}
          </div>
        ))}
      </Section>

      <Section title="Input group">
        {states.map(({ name, invalid, disabled }) => (
          <div key={name} className="space-y-2">
            <Label htmlFor={`group-${name}`}>{name}</Label>
            <InputGroup>
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
              <InputGroupInput
                id={`group-${name}`}
                placeholder="Search items"
                aria-invalid={invalid}
                disabled={disabled}
              />
            </InputGroup>
          </div>
        ))}

        <div className="space-y-2">
          <Label htmlFor="group-password">Password</Label>
          <InputGroup>
            <InputGroupInput
              id="group-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </div>

        <div className="space-y-2">
          <Label htmlFor="group-price">Price</Label>
          <InputGroup>
            <InputGroupAddon>
              <InputGroupText>Rs.</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput id="group-price" type="number" placeholder="0" />
          </InputGroup>
        </div>

        <div className="space-y-2">
          <Label htmlFor="group-message">Message</Label>
          <InputGroup>
            <InputGroupTextarea id="group-message" placeholder="Write a message" />
            <InputGroupAddon align="block-end">
              <InputGroupButton
                variant="default"
                size="sm"
                className="ml-auto"
                onClick={() => toast.success("Message sent")}
              >
                Send
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </div>
      </Section>

      <Section title="Input OTP">
        <InputOTP maxLength={6} value={otp} onChange={setOtp} aria-label="Verification code">
          <InputOTPGroup>
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <InputOTPSlot key={index} index={index} />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </Section>

      <Section title="Switch">
        <div className="flex items-center gap-2">
          <Switch id="switch-default" defaultChecked />
          <Label htmlFor="switch-default">Email notifications</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch id="switch-disabled" disabled />
          <Label htmlFor="switch-disabled">Disabled</Label>
        </div>
      </Section>

      <Section title="Checkbox">
        {states.map(({ name, invalid, disabled }) => (
          <div key={name} className="flex items-center gap-2">
            <Checkbox id={`checkbox-${name}`} aria-invalid={invalid} disabled={disabled} />
            <Label htmlFor={`checkbox-${name}`}>{name}</Label>
          </div>
        ))}
      </Section>

      <Section title="Radio group">
        <RadioGroup defaultValue="lend" aria-label="Listing type">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="lend" id="radio-lend" />
            <Label htmlFor="radio-lend">Lend</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="give" id="radio-give" />
            <Label htmlFor="radio-give">Give away</Label>
          </div>
        </RadioGroup>
      </Section>

      <Section title="Tabs">
        {(["default", "line"] as const).map((variant) => (
          <Tabs key={variant} defaultValue="all">
            <TabsList variant={variant}>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="lost">Lost</TabsTrigger>
              <TabsTrigger value="found">Found</TabsTrigger>
            </TabsList>
            <TabsContent value="all">All items</TabsContent>
            <TabsContent value="lost">Lost items</TabsContent>
            <TabsContent value="found">Found items</TabsContent>
          </Tabs>
        ))}
      </Section>

      <Section title="Menu, tooltip and dialogs">
        <div className="flex flex-wrap gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>Actions</DropdownMenuTrigger>
            <DropdownMenuContent className="w-44">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Listing</DropdownMenuLabel>
                <DropdownMenuItem>
                  <Pencil /> Edit
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <Trash2 /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger render={<Button variant="secondary" />}>Hover me</TooltipTrigger>
              <TooltipContent>Tooltip text</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Dialog: for forms and details */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={<Button variant="outline" />}>Edit listing</DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <form onSubmit={handleSave} className="grid gap-4">
                <DialogHeader>
                  <DialogTitle>Edit listing</DialogTitle>
                  <DialogDescription>Update the details of your item.</DialogDescription>
                </DialogHeader>
                <div className="space-y-2">
                  <Label htmlFor="dialog-name">Item name</Label>
                  <Input id="dialog-name" defaultValue="Electric drill" />
                </div>
                <DialogFooter>
                  <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
                  <Button type="submit">Save changes</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          {/* Alert dialog: for confirming an action */}
          <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
            <AlertDialogTrigger render={<Button variant="destructive" />}>Delete listing</AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this listing?</AlertDialogTitle>
                <AlertDialogDescription>
                  Electric drill will be permanently deleted. You can&apos;t undo this.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                <AlertDialogAction variant="destructive" isLoading={isDeleting} onClick={handleDelete}>
                  {isDeleting ? "Deleting..." : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </Section>

      <Section title="Table">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell>{item.category}</TableCell>
                <TableCell>
                  <Badge variant={item.status === "Found" ? "success" : "highlight"}>{item.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>

      <Section title="Empty state">
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PackageOpen />
            </EmptyMedia>
            <EmptyTitle>No listings yet</EmptyTitle>
            <EmptyDescription>Add your first item to start sharing with your community.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={() => toast.info("Add listing clicked")}>
              <Plus /> Add listing
            </Button>
          </EmptyContent>
        </Empty>
      </Section>

      <Section title="Skeleton">
        {/* Item card */}
        <div className="flex max-w-md flex-col gap-3 rounded-xl border p-4">
          <Skeleton className="h-45 w-full rounded-xl" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>

        {/* User or notification row */}
        <div className="flex max-w-md items-center gap-4 rounded-xl border p-4">
          <Skeleton className="size-12 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-2/3" />
          </div>
          <Skeleton className="h-9 w-20" />
        </div>
      </Section>
    </main>
  );
}
