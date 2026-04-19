"use server";

import { revalidatePath } from "next/cache";
import {
  saveDocument,
  deleteDocument,
  setDocumentStatus,
  peekNextDocNumber,
  type SaveDocumentInput,
} from "@/lib/data/documents";
import {
  saveClient,
  deleteClient,
  type SaveClientInput,
} from "@/lib/data/clients";
import {
  saveSupplier,
  deleteSupplier,
  type SaveSupplierInput,
} from "@/lib/data/suppliers";
import { savePayment, deletePayment, type SavePaymentInput } from "@/lib/data/payments";
import {
  saveOrderCost,
  deleteOrderCost,
  type SaveOrderCostInput,
} from "@/lib/data/costs";
import {
  saveShipment,
  deleteShipment,
  addShipmentEvent,
  deleteShipmentEvent,
  type SaveShipmentInput,
  type AddEventInput,
} from "@/lib/data/shipments";
import {
  saveChatArchive,
  deleteChatArchive,
  type SaveChatInput,
} from "@/lib/data/chats";
import { prisma } from "@/lib/db";
import { analyzeSupplier } from "@/lib/ai/risk-scoring";
import { extractTransactionsFromImage } from "@/lib/ai/bank-ocr";
import { generateSourcingPlan } from "@/lib/ai/sourcing";
import { extractChatFacts, answerChatQuery } from "@/lib/ai/chats";
import {
  draftLinkedInPost,
  draftColdEmail,
  scoreLead,
  summarizeCaseStudyForPost,
} from "@/lib/ai/content";
import { runAutonomousSourcing } from "@/lib/ai/autonomous-sourcing";
import { sendEmail } from "@/lib/email/resend";
import {
  registerTrackingNumber,
  getTrackingEvents,
} from "@/lib/tracking/seventeen-track";
import { getSupplier } from "@/lib/data/suppliers";
import {
  saveLead,
  setLeadStatus,
  updateLeadScore,
  deleteLead,
  type SaveLeadInput,
} from "@/lib/data/leads";
import {
  saveCaseStudy,
  deleteCaseStudy,
  type SaveCaseStudyInput,
} from "@/lib/data/case-studies";
import {
  savePost,
  deletePost,
  setPostStatus,
  type SavePostInput,
} from "@/lib/data/posts";
import type { DocumentType } from "@/lib/types";

export async function saveDocumentAction(input: SaveDocumentInput) {
  const id = await saveDocument(input);
  revalidatePath("/documents");
  revalidatePath(`/documents/${id}`);
  revalidatePath("/");
  return { id };
}

export async function deleteDocumentAction(id: string) {
  await deleteDocument(id);
  revalidatePath("/documents");
  revalidatePath("/");
}

export async function setDocumentStatusAction(id: string, status: string) {
  await setDocumentStatus(id, status);
  revalidatePath("/documents");
  revalidatePath(`/documents/${id}`);
  revalidatePath("/");
}

export async function peekNextDocNumberAction(
  docType: DocumentType,
  countryCode: string,
  dateIso: string
) {
  return peekNextDocNumber(docType, countryCode, new Date(dateIso));
}

export async function saveClientAction(input: SaveClientInput) {
  const id = await saveClient(input);
  revalidatePath("/clients");
  revalidatePath("/documents");
  revalidatePath("/");
  return { id };
}

export async function deleteClientAction(id: string) {
  await deleteClient(id);
  revalidatePath("/clients");
}

export async function saveSupplierAction(input: SaveSupplierInput) {
  const id = await saveSupplier(input);
  revalidatePath("/suppliers");
  return { id };
}

export async function deleteSupplierAction(id: string) {
  await deleteSupplier(id);
  revalidatePath("/suppliers");
}

export async function savePaymentAction(input: SavePaymentInput) {
  const id = await savePayment(input);
  revalidatePath("/statement");
  revalidatePath("/");
  return { id };
}

export async function deletePaymentAction(id: string) {
  await deletePayment(id);
  revalidatePath("/statement");
}

export async function saveOrderCostAction(input: SaveOrderCostInput) {
  const id = await saveOrderCost(input);
  revalidatePath(`/documents/${input.documentId}`);
  revalidatePath("/documents");
  revalidatePath("/");
  return { id };
}

export async function deleteOrderCostAction(id: string, documentId: string) {
  await deleteOrderCost(id);
  revalidatePath(`/documents/${documentId}`);
  revalidatePath("/documents");
  revalidatePath("/");
}

// ─── AI: Supplier risk scoring ───────────────────────────────────────

const TRUST_LEVELS = ["trusted", "cautious", "unknown", "blocked"] as const;
type TrustLevel = (typeof TRUST_LEVELS)[number];
function coerceTrust(value: string): TrustLevel {
  return (TRUST_LEVELS as readonly string[]).includes(value)
    ? (value as TrustLevel)
    : "unknown";
}

export async function runSupplierRiskAnalysisAction(supplierId: string) {
  const supplier = await getSupplier(supplierId);
  if (!supplier) throw new Error("Supplier not found");
  const analysis = await analyzeSupplier(supplier);
  await prisma.supplier.update({
    where: { id: supplierId },
    data: {
      riskScore: analysis.score,
      trustLevel: coerceTrust(analysis.trustLevel),
      riskAnalysis: JSON.stringify(analysis),
      riskAnalyzedAt: new Date(),
    },
  });
  revalidatePath(`/suppliers/${supplierId}`);
  revalidatePath("/suppliers");
  return analysis;
}

// ─── AI: Bank OCR ────────────────────────────────────────────────────

export async function extractBankTransactionsAction(params: {
  base64: string;
  mediaType: "image/jpeg" | "image/png" | "image/webp";
}) {
  return extractTransactionsFromImage(params);
}

// ─── AI: Sourcing Agent ──────────────────────────────────────────────

export async function generateSourcingPlanAction(input: {
  targetProduct: string;
  quantity?: string;
  destination?: string;
  budget?: string;
  extraConstraints?: string;
}) {
  return generateSourcingPlan(input);
}

// ─── Shipments ───────────────────────────────────────────────────────

export async function saveShipmentAction(input: SaveShipmentInput) {
  const id = await saveShipment(input);
  revalidatePath("/shipments");
  revalidatePath(`/shipments/${id}`);
  return { id };
}

export async function deleteShipmentAction(id: string) {
  await deleteShipment(id);
  revalidatePath("/shipments");
}

export async function addShipmentEventAction(input: AddEventInput) {
  await addShipmentEvent(input);
  revalidatePath("/shipments");
  revalidatePath(`/shipments/${input.shipmentId}`);
}

export async function deleteShipmentEventAction(id: string, shipmentId: string) {
  await deleteShipmentEvent(id);
  revalidatePath(`/shipments/${shipmentId}`);
}

// ─── Chat archives ───────────────────────────────────────────────────

export async function saveChatArchiveAction(input: SaveChatInput) {
  const id = await saveChatArchive(input);
  revalidatePath("/chats");
  revalidatePath(`/chats/${id}`);
  return { id };
}

export async function analyzeChatArchiveAction(id: string) {
  const arch = await prisma.chatArchive.findUnique({ where: { id } });
  if (!arch) throw new Error("Chat archive not found");
  const extraction = await extractChatFacts(arch.rawContent);
  await prisma.chatArchive.update({
    where: { id },
    data: {
      summary: extraction.summary,
      extractedJson: JSON.stringify(extraction),
    },
  });
  revalidatePath(`/chats/${id}`);
  return extraction;
}

export async function deleteChatArchiveAction(id: string) {
  await deleteChatArchive(id);
  revalidatePath("/chats");
}

// ─── Leads ───────────────────────────────────────────────────────────

export async function saveLeadAction(input: SaveLeadInput) {
  const id = await saveLead(input);
  revalidatePath("/marketing/leads");
  return { id };
}

export async function deleteLeadAction(id: string) {
  await deleteLead(id);
  revalidatePath("/marketing/leads");
}

export async function setLeadStatusAction(id: string, status: string) {
  await setLeadStatus(id, status);
  revalidatePath("/marketing/leads");
  revalidatePath(`/marketing/leads/${id}`);
}

export async function scoreLeadAction(id: string) {
  const lead = await prisma.lead.findUnique({ where: { id } });
  if (!lead) throw new Error("Lead not found");
  const result = await scoreLead({
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    company: lead.company,
    country: lead.country,
    role: lead.role,
    subject: lead.subject,
    message: lead.message,
    productInterest: lead.productInterest,
    budgetHint: lead.budgetHint,
    timeline: lead.timeline,
    source: lead.source,
  });
  await updateLeadScore(id, result.score, result.summary);
  revalidatePath("/marketing/leads");
  return result;
}

// ─── Case Studies ────────────────────────────────────────────────────

export async function saveCaseStudyAction(input: SaveCaseStudyInput) {
  const id = await saveCaseStudy(input);
  revalidatePath("/marketing/case-studies");
  revalidatePath("/site/case-studies");
  revalidatePath(`/site/case-studies/${input.slug}`);
  return { id };
}

export async function deleteCaseStudyAction(id: string) {
  await deleteCaseStudy(id);
  revalidatePath("/marketing/case-studies");
  revalidatePath("/site/case-studies");
}

// ─── Content posts ───────────────────────────────────────────────────

export async function savePostAction(input: SavePostInput) {
  const id = await savePost(input);
  revalidatePath("/marketing/posts");
  return { id };
}

export async function deletePostAction(id: string) {
  await deletePost(id);
  revalidatePath("/marketing/posts");
}

export async function setPostStatusAction(id: string, status: string) {
  await setPostStatus(id, status);
  revalidatePath("/marketing/posts");
}

export async function draftLinkedInPostAction(input: {
  angle: string;
  caseStudyId?: string;
  language?: string;
}) {
  let caseStudyContext: string | undefined;
  if (input.caseStudyId) {
    const cs = await prisma.caseStudy.findUnique({
      where: { id: input.caseStudyId },
    });
    if (cs) {
      caseStudyContext = await summarizeCaseStudyForPost(cs.fullContent);
    }
  }
  return draftLinkedInPost({
    angle: input.angle,
    caseStudyContext,
    language: input.language,
  });
}

export async function draftColdEmailAction(input: {
  recipientRole: string;
  recipientCountry: string;
  productAngle: string;
  caseStudyId?: string;
}) {
  let caseStudyContext: string | undefined;
  if (input.caseStudyId) {
    const cs = await prisma.caseStudy.findUnique({
      where: { id: input.caseStudyId },
    });
    if (cs) {
      caseStudyContext = await summarizeCaseStudyForPost(cs.fullContent);
    }
  }
  return draftColdEmail({
    recipientRole: input.recipientRole,
    recipientCountry: input.recipientCountry,
    productAngle: input.productAngle,
    caseStudyContext,
  });
}

// ─── Autonomous sourcing + email + tracking ──────────────────────────

export async function runAutonomousSourcingAction(brief: string) {
  return runAutonomousSourcing(brief);
}

export async function sendEmailFromPostAction(params: {
  postId: string;
  to: string;
  cc?: string;
}) {
  const post = await prisma.contentPost.findUnique({ where: { id: params.postId } });
  if (!post) throw new Error("Post not found");
  const subject = post.subject || "Following up";
  const result = await sendEmail({
    to: params.to,
    cc: params.cc,
    subject,
    text: post.content,
  });
  await prisma.emailOutbox.create({
    data: {
      to: params.to,
      cc: params.cc ?? null,
      subject,
      bodyText: post.content,
      status: "sent",
      providerId: result.id,
      postId: post.id,
      sentAt: new Date(),
    },
  });
  await prisma.contentPost.update({
    where: { id: post.id },
    data: { status: "published", publishedAt: new Date() },
  });
  revalidatePath("/marketing/posts");
  return { id: result.id };
}

export async function registerTrackingAction(
  shipmentId: string,
  trackingNumber: string
) {
  await registerTrackingNumber(trackingNumber);
  await prisma.shipment.update({
    where: { id: shipmentId },
    data: { trackingNumber },
  });
  revalidatePath(`/shipments/${shipmentId}`);
}

export async function syncTrackingEventsAction(shipmentId: string) {
  const shipment = await prisma.shipment.findUnique({
    where: { id: shipmentId },
  });
  if (!shipment?.trackingNumber) {
    throw new Error("Shipment has no tracking number");
  }
  const events = await getTrackingEvents(shipment.trackingNumber);
  for (const e of events) {
    // Dedupe by time+description to avoid piling duplicates on re-sync
    const existing = await prisma.shipmentEvent.findFirst({
      where: {
        shipmentId,
        occurredAt: new Date(e.time),
        description: e.description,
      },
    });
    if (existing) continue;
    await prisma.shipmentEvent.create({
      data: {
        shipmentId,
        occurredAt: new Date(e.time),
        status: e.stage || "in_transit",
        location: e.location,
        description: e.description,
      },
    });
  }
  revalidatePath(`/shipments/${shipmentId}`);
  return { eventCount: events.length };
}

export async function searchChatsAction(query: string) {
  const archives = await prisma.chatArchive.findMany({
    orderBy: { importedAt: "desc" },
    take: 40,
    include: { supplier: { select: { name: true } } },
  });
  if (archives.length === 0) return "No chats imported yet.";
  const excerpts = archives.map((a) => ({
    archiveId: a.id,
    title: a.title,
    supplierName: a.supplier?.name ?? null,
    rawExcerpt: a.summary
      ? `${a.summary}\n\n---\nRaw sample:\n${a.rawContent.slice(0, 3000)}`
      : a.rawContent.slice(0, 6000),
  }));
  return answerChatQuery({ query, excerpts });
}
