import "server-only";
import { prisma } from "../db";

export type ShipmentEventRecord = {
  id: string;
  occurredAt: Date;
  status: string;
  location: string | null;
  description: string;
};

export type ShipmentRecord = {
  id: string;
  shipmentNumber: string;
  documentId: string | null;
  clientId: string | null;
  clientName: string | null;
  trackingToken: string;
  trackingNumber: string | null;
  carrier: string | null;
  mode: string;
  status: string;
  originPort: string | null;
  destinationPort: string | null;
  etd: Date | null;
  eta: Date | null;
  actualDeparture: Date | null;
  actualArrival: Date | null;
  notes: string | null;
  events: ShipmentEventRecord[];
  createdAt: Date;
};

function buildShipmentNumber(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SH-${y}${m}${d}-${rand}`;
}

export async function listShipments(): Promise<ShipmentRecord[]> {
  const rows = await prisma.shipment.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      client: { select: { name: true } },
      events: { orderBy: { occurredAt: "desc" } },
    },
  });
  return rows.map((r) => ({
    id: r.id,
    shipmentNumber: r.shipmentNumber,
    documentId: r.documentId,
    clientId: r.clientId,
    clientName: r.client?.name ?? null,
    trackingToken: r.trackingToken,
    trackingNumber: r.trackingNumber,
    carrier: r.carrier,
    mode: r.mode,
    status: r.status,
    originPort: r.originPort,
    destinationPort: r.destinationPort,
    etd: r.etd,
    eta: r.eta,
    actualDeparture: r.actualDeparture,
    actualArrival: r.actualArrival,
    notes: r.notes,
    events: r.events.map((e) => ({
      id: e.id,
      occurredAt: e.occurredAt,
      status: e.status,
      location: e.location,
      description: e.description,
    })),
    createdAt: r.createdAt,
  }));
}

export async function getShipment(id: string): Promise<ShipmentRecord | null> {
  const r = await prisma.shipment.findUnique({
    where: { id },
    include: {
      client: { select: { name: true } },
      events: { orderBy: { occurredAt: "desc" } },
    },
  });
  if (!r) return null;
  return {
    id: r.id,
    shipmentNumber: r.shipmentNumber,
    documentId: r.documentId,
    clientId: r.clientId,
    clientName: r.client?.name ?? null,
    trackingToken: r.trackingToken,
    trackingNumber: r.trackingNumber,
    carrier: r.carrier,
    mode: r.mode,
    status: r.status,
    originPort: r.originPort,
    destinationPort: r.destinationPort,
    etd: r.etd,
    eta: r.eta,
    actualDeparture: r.actualDeparture,
    actualArrival: r.actualArrival,
    notes: r.notes,
    events: r.events.map((e) => ({
      id: e.id,
      occurredAt: e.occurredAt,
      status: e.status,
      location: e.location,
      description: e.description,
    })),
    createdAt: r.createdAt,
  };
}

export async function getShipmentByToken(
  token: string
): Promise<ShipmentRecord | null> {
  const r = await prisma.shipment.findUnique({
    where: { trackingToken: token },
    include: {
      client: { select: { name: true } },
      events: { orderBy: { occurredAt: "desc" } },
    },
  });
  if (!r) return null;
  return {
    id: r.id,
    shipmentNumber: r.shipmentNumber,
    documentId: r.documentId,
    clientId: r.clientId,
    clientName: r.client?.name ?? null,
    trackingToken: r.trackingToken,
    trackingNumber: r.trackingNumber,
    carrier: r.carrier,
    mode: r.mode,
    status: r.status,
    originPort: r.originPort,
    destinationPort: r.destinationPort,
    etd: r.etd,
    eta: r.eta,
    actualDeparture: r.actualDeparture,
    actualArrival: r.actualArrival,
    notes: r.notes,
    events: r.events.map((e) => ({
      id: e.id,
      occurredAt: e.occurredAt,
      status: e.status,
      location: e.location,
      description: e.description,
    })),
    createdAt: r.createdAt,
  };
}

export type SaveShipmentInput = {
  id?: string;
  clientId?: string;
  documentId?: string;
  trackingNumber?: string;
  carrier?: string;
  mode?: string;
  status?: string;
  originPort?: string;
  destinationPort?: string;
  etd?: Date;
  eta?: Date;
  actualDeparture?: Date;
  actualArrival?: Date;
  notes?: string;
};

export async function saveShipment(input: SaveShipmentInput) {
  const data = {
    clientId: input.clientId || null,
    documentId: input.documentId || null,
    trackingNumber: input.trackingNumber || null,
    carrier: input.carrier || null,
    mode: input.mode ?? "sea_lcl",
    status: input.status ?? "created",
    originPort: input.originPort || null,
    destinationPort: input.destinationPort || null,
    etd: input.etd ?? null,
    eta: input.eta ?? null,
    actualDeparture: input.actualDeparture ?? null,
    actualArrival: input.actualArrival ?? null,
    notes: input.notes || null,
  };
  if (input.id) {
    await prisma.shipment.update({ where: { id: input.id }, data });
    return input.id;
  }
  const created = await prisma.shipment.create({
    data: { ...data, shipmentNumber: buildShipmentNumber() },
  });
  return created.id;
}

export async function deleteShipment(id: string) {
  await prisma.shipment.delete({ where: { id } });
}

export type AddEventInput = {
  shipmentId: string;
  occurredAt: Date;
  status: string;
  location?: string;
  description: string;
};

export async function addShipmentEvent(input: AddEventInput) {
  await prisma.shipmentEvent.create({
    data: {
      shipmentId: input.shipmentId,
      occurredAt: input.occurredAt,
      status: input.status,
      location: input.location || null,
      description: input.description,
    },
  });
  // Optionally update top-level status
  await prisma.shipment.update({
    where: { id: input.shipmentId },
    data: { status: input.status },
  });
}

export async function deleteShipmentEvent(id: string) {
  await prisma.shipmentEvent.delete({ where: { id } });
}
