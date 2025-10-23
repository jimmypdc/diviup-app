"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ExpenseInput } from "@/lib/zod-schemas";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type FormValues = z.infer<typeof ExpenseInput>;

export function ExpenseForm({ presetFamilyId }: { presetFamilyId?: string }) {
  const [uploading, setUploading] = useState(false);
  const [keys, setKeys] = useState<string[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(ExpenseInput),
    defaultValues: {
      familyId: presetFamilyId || "",
      date: new Date(),
      category: "medical",
      amount: 0,
      notes: "",
      receiptKeys: [],
    },
  });

  async function signAndUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const key = `receipts/${Date.now()}-${file.name}`;
        const res = await fetch("/api/files/sign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key, contentType: file.type || "application/octet-stream" }),
        });
        const { url } = await res.json();
        await fetch(url, { method: "PUT", body: file });
        uploaded.push(key);
      }
      setKeys(prev => [...prev, ...uploaded]);
      toast.success(`Uploaded ${uploaded.length} file(s)`);
    } catch (e: any) {
      toast.error(e.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(values: FormValues) {
    const payload = { ...values, receiptKeys: keys };
    const res = await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const msg = await res.text();
      toast.error(`Error: ${msg}`);
      return;
    }
    const data = await res.json();
    toast.success("Expense submitted");
    form.reset();
    setKeys([]);
    console.log("Created expense", data);
  }

  const { register, handleSubmit, formState: { errors } } = form;

  return (
    <Card className="max-w-2xl">
      <CardHeader><CardTitle>New Expense</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="familyId">Family ID</Label>
          <Input id="familyId" placeholder="cuid()" {...register("familyId")} />
          {errors.familyId && <p className="text-sm text-red-600">{errors.familyId.message as string}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="date">Date</Label>
            <Input id="date" type="date" {...register("date", { valueAsDate: true })} />
            {errors.date && <p className="text-sm text-red-600">{String(errors.date.message)}</p>}
          </div>
          <div>
            <Label htmlFor="category">Category</Label>
            <Select id="category" defaultValue="medical" {...register("category")}>
              <option value="medical">Medical</option>
              <option value="school">School</option>
              <option value="childcare">Childcare</option>
              <option value="activities">Activities</option>
              <option value="travel">Travel</option>
              <option value="misc">Misc</option>
            </Select>
            {errors.category && <p className="text-sm text-red-600">{String(errors.category.message)}</p>}
          </div>
        </div>
        <div>
          <Label htmlFor="amount">Amount</Label>
          <Input id="amount" type="number" step="0.01" {...register("amount", { valueAsNumber: true })} />
          {errors.amount && <p className="text-sm text-red-600">{String(errors.amount.message)}</p>}
        </div>
        <div>
          <Label htmlFor="notes">Notes</Label>
          <Textarea id="notes" rows={4} placeholder="Optional details..." {...register("notes")} />
          {errors.notes && <p className="text-sm text-red-600">{String(errors.notes.message)}</p>}
        </div>
        <div>
          <Label htmlFor="receipt">Receipts</Label>
          <Input id="receipt" type="file" multiple onChange={e => signAndUpload(e.target.files)} />
          <p className="mt-1 text-xs text-slate-500">Uploaded: {keys.length} file(s)</p>
        </div>
      </CardContent>
      <CardFooter className="flex gap-3">
        <Button onClick={handleSubmit(onSubmit)} disabled={uploading}>Submit</Button>
        <Button variant="outline" type="button" onClick={() => { form.reset(); setKeys([]); }}>Reset</Button>
      </CardFooter>
    </Card>
  );
}
