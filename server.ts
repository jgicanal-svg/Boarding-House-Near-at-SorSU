import dotenv from 'dotenv';
dotenv.config({ override: true });
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ensureInlandBulanCoordinate } from './src/utils/bulanLocations.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface Owner {
  id: string;
  name: string;
  email: string;
  contact_information: string;
  created_at: string;
}

interface Listing {
  id: string;
  owner_id: string;
  verified_by?: string;
  name: string;
  description: string;
  monthly_price: number;
  address: string;
  latitude: number;
  longitude: number;
  facilities: string[];
  status: 'AWAITING_VERIFICATION' | 'VERIFIED' | 'REJECTED' | 'RESERVED' | 'TAKEN' | 'EXPIRED';
  rejection_reason?: string;
  submitted_at: string;
  verified_at?: string;
  updated_at: string;
  photos: string[];
  owner: Owner;
  verification_checklist?: {
    price_checked: boolean;
    photos_checked: boolean;
    availability_checked: boolean;
    notes: string;
    verifier_name: string;
    created_at: string;
  };
}

interface Inquiry {
  id: string;
  listing_id: string;
  student_email?: string;
  message?: string;
  created_at: string;
}

type AuditLogActorRole = 'STUDENT' | 'OWNER' | 'VERIFIER' | 'SYSTEM';

interface AuditLog {
  id: string;
  user_id?: string;
  actor_email: string;
  actor_name: string;
  actor_role: AuditLogActorRole;
  action: string;
  entity_type: string;
  entity_id?: string;
  details?: Record<string, unknown>;
  created_at: string;
}

// Seed owners with emails for login
let owners: Owner[] = [
  {
    id: 'owner-1',
    name: 'Sj5 Boarding House Management',
    email: 'maria@bulanowner.com',
    contact_information: '0995 934 5667',
    created_at: new Date(Date.now() - 30 * 86400000).toISOString()
  },
  {
    id: 'owner-2',
    name: 'Gutierrez Boarding Houses',
    email: 'juanico@bulanowner.com',
    contact_information: '0918 765 4321',
    created_at: new Date(Date.now() - 25 * 86400000).toISOString()
  },
  {
    id: 'owner-3',
    name: 'Valmariz Boarding House',
    email: 'corp@bulanowner.com',
    contact_information: '0917 348 9832',
    created_at: new Date(Date.now() - 15 * 86400000).toISOString()
  },
  {
    id: 'owner-4',
    name: 'Rosa Habagat',
    email: 'rosa@bulanowner.com',
    contact_information: '0915 444 3322',
    created_at: new Date(Date.now() - 5 * 86400000).toISOString()
  }
];

let listings: Listing[] = [
  {
    id: 'list-1',
    owner_id: 'owner-1',
    verified_by: 'Verifier Engr. Technologia',
    name: 'Sj5 Boarding House',
    description: 'Condominium-style bedspacer accommodation specifically for ladies along Gillego Street, Barangay Obrero, Bulan, 4706 Sorsogon. Includes on-site and free street parking in a convenient residential setting.',
    monthly_price: 1500,
    address: 'Gillego Street, Barangay Obrero, Bulan, 4706 Sorsogon',
    latitude: 12.66916,
    longitude: 123.87919,
    facilities: ['Ladies Only Bedspace', 'Parking', 'Free Street Parking'],
    status: 'VERIFIED',
    submitted_at: new Date(Date.now() - 20 * 86400000).toISOString(),
    verified_at: new Date(Date.now() - 19 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    photos: [
      '/assets/images/student_room_interior_1793166105502.jpg',
      '/assets/images/bulan_boarding_hero_1793166105471.jpg'
    ],
    owner: owners[0],
    verification_checklist: {
      price_checked: true,
      photos_checked: true,
      availability_checked: true,
      notes: 'Personally inspected by verifier at Gillego Street, Barangay Obrero. Verified ladies bedspacer rooms, on-site parking, and free street parking.',
      verifier_name: 'Engr. Technologia (Lead Verifier)',
      created_at: new Date(Date.now() - 19 * 86400000).toISOString()
    }
  },
  {
    id: 'list-2',
    owner_id: 'owner-2',
    verified_by: 'Verifier Engr. Technologia',
    name: 'Gutierrez Boarding Houses',
    description: 'Residential student housing complex at Purok 2, Barangay Managa-naga, Bulan, 4706 Sorsogon. Located within walking distance or a short tricycle ride to downtown Bulan and SorSU Bulan Campus.',
    monthly_price: 1800,
    address: 'Purok 2, Barangay Managa-naga, Bulan, 4706 Sorsogon',
    latitude: 12.6724,
    longitude: 123.8782,
    facilities: ['Study Area', 'Kitchen Access', 'Laundry Area', 'Water Included'],
    status: 'VERIFIED',
    submitted_at: new Date(Date.now() - 15 * 86400000).toISOString(),
    verified_at: new Date(Date.now() - 14 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    photos: [
      '/assets/images/bulan_boarding_hero_1793166105471.jpg',
      '/assets/images/student_room_interior_1793166105502.jpg'
    ],
    owner: owners[1],
    verification_checklist: {
      price_checked: true,
      photos_checked: true,
      availability_checked: true,
      notes: 'Verified residential student complex in Purok 2, Barangay Managa-naga. Accessible to downtown Bulan and SorSU by walk or short tricycle ride.',
      verifier_name: 'Engr. Technologia (Lead Verifier)',
      created_at: new Date(Date.now() - 14 * 86400000).toISOString()
    }
  },
  {
    id: 'list-3',
    owner_id: 'owner-3',
    verified_by: 'Verifier Prof. Sorsu',
    name: 'Valmariz Boarding House',
    description: 'Student dormitory at Zone 8, Bulan, 4706 Sorsogon within walking distance to SorSU Bulan Campus. Accepts both male and female boarders and includes free Wi-Fi and water.',
    monthly_price: 1600,
    address: 'Zone 8, Bulan, 4706 Sorsogon (walking distance to SorSU Bulan Campus)',
    latitude: 12.66578,
    longitude: 123.88175,
    facilities: ['Wi-Fi', 'Water Included', 'Male & Female Accepted', 'Study Area'],
    status: 'VERIFIED',
    submitted_at: new Date(Date.now() - 10 * 86400000).toISOString(),
    verified_at: new Date(Date.now() - 9 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    photos: [
      '/assets/images/student_room_interior_1793166105502.jpg'
    ],
    owner: owners[2],
    verification_checklist: {
      price_checked: true,
      photos_checked: true,
      availability_checked: true,
      notes: 'Verified student dormitory in Zone 8 (Zone VIII Poblacion) within walking distance to SorSU Bulan Campus. Confirmed free Wi-Fi and water.',
      verifier_name: 'Prof. Sorsu',
      created_at: new Date(Date.now() - 9 * 86400000).toISOString()
    }
  },
  {
    id: 'list-4',
    owner_id: 'owner-1',
    name: 'Sj5 Annex Ladies Bedspace',
    description: 'Newly prepared ladies bedspace extension near Gillego Street, Barangay Obrero, Bulan, 4706 Sorsogon.',
    monthly_price: 1600,
    address: 'Gillego Street, Barangay Obrero, Bulan, 4706 Sorsogon',
    latitude: 12.66935,
    longitude: 123.87945,
    facilities: ['Parking', 'Water Included', 'Study Area'],
    status: 'AWAITING_VERIFICATION',
    submitted_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    photos: [
      '/assets/images/student_room_interior_1793166105502.jpg'
    ],
    owner: owners[0]
  },
  {
    id: 'list-5',
    owner_id: 'owner-4',
    name: 'Libertad Outer Transient Rooms',
    description: 'Transient rooms in outer Libertad area, awaiting pathway lighting upgrades.',
    monthly_price: 2800,
    address: 'Libertad, Bulan, 4706 Sorsogon',
    latitude: 12.6637,
    longitude: 123.8772,
    facilities: ['Kitchen Access', 'Laundry Area'],
    status: 'REJECTED',
    rejection_reason: 'Location is too far from SSU Bulan Campus (more than 2.0 km) and lacks required student safety lighting along the pathway.',
    submitted_at: new Date(Date.now() - 8 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 6 * 86400000).toISOString(),
    photos: [
      '/assets/images/bulan_boarding_hero_1793166105471.jpg'
    ],
    owner: owners[3]
  }
];

let inquiries: Inquiry[] = [];

const VALID_AUDIT_ROLES: AuditLogActorRole[] = ['STUDENT', 'OWNER', 'VERIFIER', 'SYSTEM'];

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeAuditDetails(details: unknown): Record<string, unknown> {
  if (!details || typeof details !== 'object' || Array.isArray(details)) {
    return {};
  }
  const clean: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(details as Record<string, unknown>)) {
    if (/password|token|secret|apikey|api_key/i.test(key)) continue;
    const safeKey = key.slice(0, 64);
    if (typeof val === 'string') {
      clean[safeKey] = val.slice(0, 300);
    } else if (typeof val === 'number' || typeof val === 'boolean') {
      clean[safeKey] = val;
    }
  }
  return clean;
}

function createInitialAuditLogs(): AuditLog[] {
  return [
    {
      id: 'audit-seed-1',
      user_id: 'verifier@sorsu.edu.ph',
      actor_email: 'verifier@sorsu.edu.ph',
      actor_name: 'Engr. Technologia (Lead Verifier)',
      actor_role: 'VERIFIER',
      action: 'LISTING_APPROVED',
      entity_type: 'listing',
      entity_id: 'list-1',
      details: { listing_name: 'Sj5 Boarding House', new_status: 'VERIFIED' },
      created_at: new Date(Date.now() - 19 * 86400000).toISOString()
    },
    {
      id: 'audit-seed-2',
      user_id: 'verifier@sorsu.edu.ph',
      actor_email: 'verifier@sorsu.edu.ph',
      actor_name: 'Engr. Technologia (Lead Verifier)',
      actor_role: 'VERIFIER',
      action: 'LISTING_APPROVED',
      entity_type: 'listing',
      entity_id: 'list-2',
      details: { listing_name: 'Gutierrez Boarding Houses', new_status: 'VERIFIED' },
      created_at: new Date(Date.now() - 14 * 86400000).toISOString()
    },
    {
      id: 'audit-seed-3',
      user_id: 'verifier@sorsu.edu.ph',
      actor_email: 'verifier@sorsu.edu.ph',
      actor_name: 'Prof. Sorsu',
      actor_role: 'VERIFIER',
      action: 'LISTING_APPROVED',
      entity_type: 'listing',
      entity_id: 'list-3',
      details: { listing_name: 'Valmariz Boarding House', new_status: 'VERIFIED' },
      created_at: new Date(Date.now() - 9 * 86400000).toISOString()
    },
    {
      id: 'audit-seed-4',
      user_id: 'verifier@sorsu.edu.ph',
      actor_email: 'verifier@sorsu.edu.ph',
      actor_name: 'Engr. Technologia (Lead Verifier)',
      actor_role: 'VERIFIER',
      action: 'LISTING_REJECTED',
      entity_type: 'listing',
      entity_id: 'list-5',
      details: { listing_name: 'Libertad Outer Transient Rooms', reason: 'Distance & pathway safety lighting' },
      created_at: new Date(Date.now() - 6 * 86400000).toISOString()
    },
    {
      id: 'audit-seed-5',
      user_id: 'owner-1',
      actor_email: 'maria@bulanowner.com',
      actor_name: 'Sj5 Boarding House Management',
      actor_role: 'OWNER',
      action: 'LISTING_CREATED',
      entity_type: 'listing',
      entity_id: 'list-4',
      details: { listing_name: 'Sj5 Annex Ladies Bedspace', monthly_price: 1600 },
      created_at: new Date(Date.now() - 2 * 86400000).toISOString()
    }
  ];
}

let auditLogs: AuditLog[] = createInitialAuditLogs();

function recordServerAuditLog(entry: {
  user_id?: string;
  actor_email?: string;
  actor_name?: string;
  actor_role?: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  details?: unknown;
}): AuditLog {
  const normalizedRole = String(entry.actor_role || 'SYSTEM').toUpperCase() as AuditLogActorRole;
  const safeRole: AuditLogActorRole = VALID_AUDIT_ROLES.includes(normalizedRole) ? normalizedRole : 'SYSTEM';
  const resolvedEmail = String(entry.actor_email || 'system@ssubulan-housing.edu.ph').trim().slice(0, 160);
  const resolvedUserId = String(entry.user_id || resolvedEmail).trim().slice(0, 160);
  const logEntry: AuditLog = {
    id: `audit-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    user_id: resolvedUserId,
    actor_email: resolvedEmail,
    actor_name: String(entry.actor_name || 'SSU Housing User').trim().slice(0, 120),
    actor_role: safeRole,
    action: String(entry.action || 'SYSTEM_ACTION').trim().toUpperCase().slice(0, 80),
    entity_type: String(entry.entity_type || 'system').trim().toLowerCase().slice(0, 50),
    entity_id: entry.entity_id ? String(entry.entity_id).trim().slice(0, 100) : undefined,
    details: sanitizeAuditDetails(entry.details),
    created_at: new Date().toISOString()
  };

  const nowMs = Date.now();
  const latest = auditLogs[0];
  if (
    latest &&
    latest.action === logEntry.action &&
    latest.entity_type === logEntry.entity_type &&
    (latest.entity_id || '') === (logEntry.entity_id || '') &&
    nowMs - new Date(latest.created_at).getTime() < 4000
  ) {
    const merged: AuditLog = {
      ...latest,
      user_id: entry.user_id ? logEntry.user_id : latest.user_id || logEntry.user_id,
      actor_email:
        entry.actor_email && entry.actor_email !== 'system@ssubulan-housing.edu.ph'
          ? logEntry.actor_email
          : latest.actor_email,
      actor_name:
        entry.actor_name && entry.actor_name !== 'SSU Housing User'
          ? logEntry.actor_name
          : latest.actor_name,
      actor_role: entry.actor_role ? logEntry.actor_role : latest.actor_role,
      details: { ...(latest.details || {}), ...(logEntry.details || {}) }
    };
    auditLogs[0] = merged;
    return merged;
  }

  auditLogs = [logEntry, ...auditLogs].slice(0, 500);
  return logEntry;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Security HTTP Headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Ensure all /api/* responses are JSON
  app.use('/api', (req, res, next) => {
    res.setHeader('Content-Type', 'application/json');
    next();
  });

  // API Routes
  
  app.get('/api/listings', (req, res) => {
    const { status, search, min_price, max_price, facility, zone, owner_id } = req.query;
    
    let result = [...listings];

    if (owner_id) {
      result = result.filter(l => l.owner_id === owner_id);
      return res.json(result);
    }

    if (status) {
      result = result.filter(l => l.status === status);
    } else {
      result = result.filter(l => l.status === 'VERIFIED' || l.status === 'RESERVED' || l.status === 'TAKEN');
    }

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      result = result.filter(l => l.name.toLowerCase().includes(q) || l.address.toLowerCase().includes(q) || l.description.toLowerCase().includes(q));
    }

    if (min_price) {
      const min = Number(min_price);
      result = result.filter(l => l.monthly_price >= min);
    }

    if (max_price) {
      const max = Number(max_price);
      result = result.filter(l => l.monthly_price <= max);
    }

    if (facility && typeof facility === 'string') {
      result = result.filter(l => l.facilities.includes(facility));
    }

    if (zone && typeof zone === 'string') {
      const z = zone.toLowerCase();
      result = result.filter(l => {
        const addr = l.address.toLowerCase();
        if (z.includes('zone viii') || z.includes('zone 8') || z.includes('loyo') || z.includes('barangay 8')) {
          return addr.includes('zone viii') || addr.includes('zone 8') || addr.includes('loyo') || addr.includes('barangay 8');
        }
        if (z.includes('managa')) {
          return addr.includes('managa-naga') || addr.includes('managanaga') || addr.includes('managa naga');
        }
        return addr.includes(z);
      });
    }

    res.json(result);
  });

  app.get('/api/listings/:id', (req, res) => {
    const listing = listings.find(l => l.id === req.params.id);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    res.json(listing);
  });

  app.post('/api/listings', (req, res) => {
    const { owner_id, owner_name, contact_information, name, description, monthly_price, address, latitude, longitude, facilities, photos } = req.body;

    let targetOwner: Owner;
    if (owner_id) {
      const existing = owners.find(o => o.id === owner_id);
      if (existing) {
        targetOwner = existing;
      } else {
        return res.status(404).json({ error: 'Owner not found' });
      }
    } else {
      if (!name || !monthly_price || !address || !owner_name || !contact_information) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      const ownerId = `owner-${Date.now()}`;
      targetOwner = {
        id: ownerId,
        name: owner_name,
        email: `${owner_name.toLowerCase().replace(/\s+/g, '')}@bulanowner.com`,
        contact_information,
        created_at: new Date().toISOString()
      };
      owners.push(targetOwner);
    }

    const newListingId = `list-${Date.now()}`;
    const safeCoords = ensureInlandBulanCoordinate(
      latitude !== undefined && latitude !== null && latitude !== '' ? Number(latitude) : undefined,
      longitude !== undefined && longitude !== null && longitude !== '' ? Number(longitude) : undefined,
      address,
      newListingId
    );

    const newListing: Listing = {
      id: newListingId,
      owner_id: targetOwner.id,
      name,
      description: description || '',
      monthly_price: Number(monthly_price),
      address,
      latitude: safeCoords.lat,
      longitude: safeCoords.lng,
      facilities: Array.isArray(facilities) ? facilities : [],
      status: 'AWAITING_VERIFICATION',
      submitted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      photos: Array.isArray(photos) && photos.length > 0 ? photos : ['/assets/images/student_room_interior_1793166105502.jpg'],
      owner: targetOwner
    };

    listings.push(newListing);
    recordServerAuditLog({
      actor_email: targetOwner.email,
      actor_name: targetOwner.name,
      actor_role: 'OWNER',
      action: 'LISTING_CREATED',
      entity_type: 'listing',
      entity_id: newListing.id,
      details: { listing_name: newListing.name, monthly_price: newListing.monthly_price, address: newListing.address }
    });
    res.status(201).json(newListing);
  });

  app.post('/api/listings/:id/resubmit', (req, res) => {
    const listing = listings.find(l => l.id === req.params.id);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const { name, description, monthly_price, address, latitude, longitude, facilities, photos } = req.body;
    if (name) listing.name = name;
    if (description) listing.description = description;
    if (monthly_price) listing.monthly_price = Number(monthly_price);
    if (address) listing.address = address;
    if (facilities) listing.facilities = facilities;
    if (photos && photos.length > 0) listing.photos = photos;
    const updatedCoords = ensureInlandBulanCoordinate(
      latitude !== undefined ? Number(latitude) : listing.latitude,
      longitude !== undefined ? Number(longitude) : listing.longitude,
      listing.address,
      listing.id
    );
    listing.latitude = updatedCoords.lat;
    listing.longitude = updatedCoords.lng;

    listing.status = 'AWAITING_VERIFICATION';
    listing.rejection_reason = undefined;
    listing.updated_at = new Date().toISOString();

    recordServerAuditLog({
      actor_email: listing.owner.email,
      actor_name: listing.owner.name,
      actor_role: 'OWNER',
      action: 'LISTING_RESUBMITTED',
      entity_type: 'listing',
      entity_id: listing.id,
      details: { listing_name: listing.name, status: listing.status }
    });

    res.json(listing);
  });

  app.post('/api/inquiries', (req, res) => {
    const { listing_id, message, student_email } = req.body;
    const listing = listings.find(l => l.id === listing_id);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const inquiry: Inquiry = {
      id: `inq-${Date.now()}`,
      listing_id,
      student_email,
      message,
      created_at: new Date().toISOString()
    };
    inquiries.push(inquiry);
    res.status(201).json({ success: true, inquiry });
  });

  // Listing Reports
  let listingReports: { id: string; listing_id: string; reason: string; details?: string; student_email?: string; created_at: string }[] = [];

  app.post('/api/reports', (req, res) => {
    const { listing_id, reason, details, student_email } = req.body;
    const listing = listings.find(l => l.id === listing_id);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const report = {
      id: `rep-${Date.now()}`,
      listing_id,
      reason: reason || 'Inaccurate Information',
      details: details || '',
      student_email: student_email || 'student@ssubulan.edu.ph',
      created_at: new Date().toISOString()
    };
    listingReports.push(report);
    recordServerAuditLog({
      actor_email: report.student_email,
      actor_name: report.student_email.split('@')[0] || 'Student',
      actor_role: 'STUDENT',
      action: 'REPORT_SUBMITTED',
      entity_type: 'report',
      entity_id: report.id,
      details: { listing_id: listing.id, listing_name: listing.name, reason: report.reason }
    });
    res.status(201).json({ success: true, report, message: 'Report submitted successfully. Admin team will review this property.' });
  });

  app.get('/api/reports', (req, res) => {
    res.json(listingReports);
  });

  // System Integrity Audit Logs API
  app.get('/api/audit-logs', (req, res) => {
    const { action, role, limit } = req.query;
    let filtered = [...auditLogs];

    if (action && typeof action === 'string') {
      const normalizedAction = action.trim().toUpperCase();
      filtered = filtered.filter((log) => log.action === normalizedAction);
    }

    if (role && typeof role === 'string') {
      const normalizedRole = role.trim().toUpperCase();
      filtered = filtered.filter((log) => log.actor_role === normalizedRole);
    }

    const parsedLimit = limit ? Math.min(Math.max(Number(limit) || 100, 1), 200) : 100;
    res.json(filtered.slice(0, parsedLimit));
  });

  app.post('/api/audit-logs', (req, res) => {
    const { user_id, actor_email, actor_name, actor_role, action, entity_type, entity_id, details } = req.body || {};

    if (!action || typeof action !== 'string' || !action.trim()) {
      return res.status(400).json({ error: 'Audit log action is required.' });
    }
    if (!entity_type || typeof entity_type !== 'string' || !entity_type.trim()) {
      return res.status(400).json({ error: 'Audit log entity_type is required.' });
    }

    const created = recordServerAuditLog({
      user_id: typeof user_id === 'string' ? user_id : undefined,
      actor_email: typeof actor_email === 'string' ? actor_email : undefined,
      actor_name: typeof actor_name === 'string' ? actor_name : undefined,
      actor_role: typeof actor_role === 'string' ? actor_role : undefined,
      action,
      entity_type,
      entity_id: typeof entity_id === 'string' ? entity_id : undefined,
      details
    });

    res.status(201).json({ success: true, log: created });
  });


  // Store passwords updated through the reset-password recovery flow & registered accounts
  const updatedUserPasswords = new Map<string, string>();
  interface RegisteredUser {
    id: string;
    name: string;
    email: string;
    password: string;
    role: 'STUDENT' | 'OWNER' | 'VERIFIER';
    contact_information?: string;
    verified: boolean;
    created_at: string;
  }
  interface RegistrationVerificationRecord {
    code: string;
    email: string;
    expiresAt: number;
  }
  const registeredUsers = new Map<string, RegisteredUser>();
  const registrationVerificationCodes = new Map<string, RegistrationVerificationRecord>();

  const strongPasswordRegex = /^(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/~`]).{8,}$/;

  async function dispatchRegistrationActivationEmail(
    recipientEmail: string,
    recipientName: string,
    role: string,
    code: string
  ): Promise<{ ok: true } | { ok: false; httpStatus: number; error: string }> {
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL || 'support@ssubulan-housing.edu.ph';

    if (!apiKey || apiKey === 'xkeysib-your-brevo-api-key-here') {
      return {
        ok: false,
        httpStatus: 400,
        error: 'Brevo email service is not configured. Please set BREVO_API_KEY on the server to send activation codes via email.'
      };
    }

    try {
      const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': apiKey,
          'Content-Type': 'application/json',
          'accept': 'application/json'
        },
        body: JSON.stringify({
          sender: { name: 'SSU Bulan Housing Activation', email: senderEmail },
          to: [{ email: recipientEmail, name: recipientName }],
          subject: `${code} is your Account Activation Code - SSU Bulan Housing`,
          htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e4e4e7; border-radius: 16px; background: #ffffff;">
              <div style="text-align: center; margin-bottom: 20px;">
                <h2 style="color: #800000; margin: 0;">Sorsogon State University - Bulan Campus</h2>
                <p style="color: #71717a; font-size: 13px; margin: 4px 0 0 0;">Verified Boarding House & Housing Portal</p>
              </div>
              <p style="color: #27272a; font-size: 14px;">Hello ${recipientName},</p>
              <p style="color: #27272a; font-size: 14px; line-height: 1.5;">
                Thank you for registering for a <strong>${role}</strong> account. To activate your account, please enter the 6-digit confirmation code below:
              </p>
              <div style="text-align: center; margin: 24px 0;">
                <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #800000; background: #fef3c7; padding: 12px 24px; border-radius: 12px; border: 1px solid #fde68a;">
                  ${code}
                </span>
              </div>
              <p style="color: #71717a; font-size: 12px;">
                This activation code is valid for 15 minutes. Your account will remain inactive until this code is confirmed.
              </p>
              <hr style="border: none; border-top: 1px solid #e4e4e7; margin: 20px 0;" />
              <p style="color: #a1a1aa; font-size: 11px; text-align: center;">SSU Bulan Campus Housing Office • Bulan, Sorsogon</p>
            </div>
          `
        })
      });

      if (!brevoRes.ok) {
        const errBody = await brevoRes.text();
        const formatted = formatBrevoDispatchError(brevoRes.status, errBody, senderEmail);
        console.warn('Brevo registration verification dispatch warning:', brevoRes.status, formatted.error);
        return { ok: false, httpStatus: formatted.httpStatus, error: formatted.error };
      }

      return { ok: true };
    } catch (brevoErr: any) {
      console.warn('Brevo registration verification network warning:', brevoErr?.message || brevoErr);
      return {
        ok: false,
        httpStatus: 200,
        error: 'Unable to reach Brevo email service. Please try again in a moment.'
      };
    }
  }

  // Registration endpoint (creates unverified account and sends 6-digit Brevo activation code)
  app.post('/api/auth/register', async (req, res) => {
    const { name, email, password, role, contact_information } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Full name, email address, and password are required.' });
    }

    const trimmedEmail = String(email).trim().toLowerCase();
    const trimmedName = String(name).trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    if (!strongPasswordRegex.test(String(password))) {
      return res.status(400).json({
        error: 'Password must be at least 8 characters long and include at least one number and one special character.'
      });
    }

    const existingUser = registeredUsers.get(trimmedEmail);
    if (existingUser && existingUser.verified) {
      return res.status(409).json({ error: 'An account with this email address already exists. Please sign in instead.' });
    }

    const assignedRole: 'STUDENT' | 'OWNER' | 'VERIFIER' =
      role === 'OWNER' ? 'OWNER' : 'STUDENT';

    const code = crypto.randomInt(100000, 1000000).toString();
    const emailDispatch = await dispatchRegistrationActivationEmail(trimmedEmail, trimmedName, assignedRole, code);

    if ('error' in emailDispatch) {
      return res.status(emailDispatch.httpStatus).json({ success: false, error: emailDispatch.error });
    }

    const userId = existingUser?.id || `${assignedRole.toLowerCase()}-${Date.now()}`;
    const newUser: RegisteredUser = {
      id: userId,
      name: trimmedName,
      email: trimmedEmail,
      password: String(password),
      role: assignedRole,
      contact_information: contact_information ? String(contact_information).trim() : undefined,
      verified: false,
      created_at: existingUser?.created_at || new Date().toISOString()
    };

    registeredUsers.set(trimmedEmail, newUser);
    updatedUserPasswords.set(trimmedEmail, String(password));
    registrationVerificationCodes.set(trimmedEmail, {
      code,
      email: trimmedEmail,
      expiresAt: Date.now() + 15 * 60 * 1000 // 15 minutes
    });

    return res.status(201).json({
      success: true,
      requires_verification: true,
      email: trimmedEmail,
      role: assignedRole,
      expires_in_seconds: 900,
      message: `Account registered! A 6-digit activation code has been sent to ${trimmedEmail}. Please enter the code to activate your account.`
    });
  });

  // Verify 6-digit registration activation code and issue session token
  app.post('/api/auth/register/verify', (req, res) => {
    const { email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json({ error: 'Email address and 6-digit confirmation code are required.' });
    }

    const trimmedEmail = String(email).trim().toLowerCase();
    const trimmedCode = String(code).trim();
    const user = registeredUsers.get(trimmedEmail);

    if (!user) {
      return res.status(404).json({ error: 'No pending registration found for this email address.' });
    }

    if (user.verified) {
      return res.status(400).json({ error: 'This account is already activated. Please sign in.' });
    }

    const record = registrationVerificationCodes.get(trimmedEmail);
    if (!record) {
      return res.status(400).json({ error: 'No active confirmation code found. Please request a new code.' });
    }

    if (Date.now() > record.expiresAt) {
      registrationVerificationCodes.delete(trimmedEmail);
      return res.status(400).json({ error: 'Confirmation code has expired. Please request a new code.' });
    }

    if (record.code !== trimmedCode) {
      return res.status(400).json({ error: 'Incorrect confirmation code. Please check your email and try again.' });
    }

    // Activate account and consume code
    registrationVerificationCodes.delete(trimmedEmail);
    user.verified = true;

    if (user.role === 'OWNER' && !owners.some((o) => o.email === trimmedEmail)) {
      owners.push({
        id: user.id,
        name: user.name,
        email: trimmedEmail,
        contact_information: user.contact_information || '09123456789',
        created_at: user.created_at
      });
    }

    return res.json({
      success: true,
      token: `mock-${user.role.toLowerCase()}-token-${user.id}`,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      message: 'Email verified and account activated successfully!'
    });
  });

  // Resend 6-digit registration activation code via Brevo
  app.post('/api/auth/register/resend-code', async (req, res) => {
    const { email } = req.body;
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'Email address is required.' });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const user = registeredUsers.get(trimmedEmail);

    if (!user) {
      return res.status(404).json({ error: 'No account registration found for this email address.' });
    }

    if (user.verified) {
      return res.status(400).json({ error: 'This account is already verified. Please sign in instead.' });
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const emailDispatch = await dispatchRegistrationActivationEmail(trimmedEmail, user.name, user.role, code);

    if ('error' in emailDispatch) {
      return res.status(emailDispatch.httpStatus).json({ success: false, error: emailDispatch.error });
    }

    registrationVerificationCodes.set(trimmedEmail, {
      code,
      email: trimmedEmail,
      expiresAt: Date.now() + 15 * 60 * 1000
    });

    return res.json({
      success: true,
      email: trimmedEmail,
      expires_in_seconds: 900,
      message: `A fresh 6-digit activation code has been sent to ${trimmedEmail}. Please check your inbox and spam folder.`
    });
  });

  const MAX_FAILED_LOGIN_ATTEMPTS = 5;
  const LOGIN_LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
  interface FailedLoginRecord {
    count: number;
    lockedUntil: number | null;
  }
  const failedLoginAttempts = new Map<string, FailedLoginRecord>();
  const DEMO_PASSWORDS: Record<string, { password: string; role: 'STUDENT' | 'OWNER' | 'VERIFIER' }> = {
    'student@ssubulan.edu.ph': { password: 'student123', role: 'STUDENT' },
    'maria@bulanowner.com': { password: 'owner123', role: 'OWNER' },
    'juanico@bulanowner.com': { password: 'owner123', role: 'OWNER' },
    'corp@bulanowner.com': { password: 'owner123', role: 'OWNER' },
    'rosa@bulanowner.com': { password: 'owner123', role: 'OWNER' },
    'verifier@sorsu.edu.ph': { password: 'password123', role: 'VERIFIER' }
  };

  function getActiveLoginLock(email: string): { locked: boolean; lockedUntil: number | null; retryAfterSeconds: number } {
    const rec = failedLoginAttempts.get(email);
    if (!rec || !rec.lockedUntil) {
      return { locked: false, lockedUntil: null, retryAfterSeconds: 0 };
    }
    if (Date.now() >= rec.lockedUntil) {
      failedLoginAttempts.delete(email);
      return { locked: false, lockedUntil: null, retryAfterSeconds: 0 };
    }
    return {
      locked: true,
      lockedUntil: rec.lockedUntil,
      retryAfterSeconds: Math.max(1, Math.ceil((rec.lockedUntil - Date.now()) / 1000))
    };
  }

  function recordFailedLoginAttempt(email: string, role: string) {
    const existing = failedLoginAttempts.get(email);
    const nextCount = (existing?.count || 0) + 1;
    if (nextCount >= MAX_FAILED_LOGIN_ATTEMPTS) {
      const lockedUntil = Date.now() + LOGIN_LOCKOUT_DURATION_MS;
      failedLoginAttempts.set(email, { count: MAX_FAILED_LOGIN_ATTEMPTS, lockedUntil });
      recordServerAuditLog({
        actor_email: email,
        actor_name: email.split('@')[0],
        actor_role: role,
        action: 'ACCOUNT_LOCKED',
        entity_type: 'account',
        entity_id: email,
        details: { failed_attempts: MAX_FAILED_LOGIN_ATTEMPTS, lockout_minutes: 15, role }
      });
      return {
        locked: true,
        attempts: MAX_FAILED_LOGIN_ATTEMPTS,
        remainingAttempts: 0,
        lockedUntil,
        retryAfterSeconds: Math.ceil(LOGIN_LOCKOUT_DURATION_MS / 1000)
      };
    }

    failedLoginAttempts.set(email, { count: nextCount, lockedUntil: null });
    const remainingAttempts = MAX_FAILED_LOGIN_ATTEMPTS - nextCount;
    recordServerAuditLog({
      actor_email: email,
      actor_name: email.split('@')[0],
      actor_role: role,
      action: 'LOGIN_FAILED',
      entity_type: 'account',
      entity_id: email,
      details: { failed_attempts: nextCount, remaining_attempts: remainingAttempts, role }
    });
    return {
      locked: false,
      attempts: nextCount,
      remainingAttempts,
      lockedUntil: null,
      retryAfterSeconds: 0
    };
  }

  app.get('/api/auth/lock-status', (req, res) => {
    const rawEmail = typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';
    if (!rawEmail) {
      return res.json({ locked: false, attempts: 0, attempts_remaining: MAX_FAILED_LOGIN_ATTEMPTS, retry_after_seconds: 0 });
    }
    const lock = getActiveLoginLock(rawEmail);
    const rec = failedLoginAttempts.get(rawEmail);
    return res.json({
      locked: lock.locked,
      locked_until: lock.lockedUntil,
      retry_after_seconds: lock.retryAfterSeconds,
      attempts: rec?.count || 0,
      attempts_remaining: lock.locked ? 0 : Math.max(0, MAX_FAILED_LOGIN_ATTEMPTS - (rec?.count || 0))
    });
  });

  // Auth logins (with 5-attempt wrong-password lockout)
  app.post('/api/auth/login', (req, res) => {
    const { email, password, role } = req.body || {};

    if (!email) {
      return res.status(400).json({ error: 'Email address is required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const assignedRole =
      role ||
      (normalizedEmail.includes('verifier') || normalizedEmail === 'verifier@sorsu.edu.ph'
        ? 'VERIFIER'
        : normalizedEmail.includes('owner') || normalizedEmail.includes('bulanowner.com')
        ? 'OWNER'
        : 'STUDENT');

    // Enforce active lockout before verifying password
    const activeLock = getActiveLoginLock(normalizedEmail);
    if (activeLock.locked) {
      const mins = Math.floor(activeLock.retryAfterSeconds / 60);
      const secs = activeLock.retryAfterSeconds % 60;
      return res.status(423).json({
        error: `Account temporarily locked due to ${MAX_FAILED_LOGIN_ATTEMPTS} wrong password attempts. Try again in ${mins}m ${String(secs).padStart(2, '0')}s or reset your password via email.`,
        locked: true,
        locked_until: activeLock.lockedUntil,
        retry_after_seconds: activeLock.retryAfterSeconds,
        attempts_remaining: 0
      });
    }

    const sendWrongPasswordResponse = () => {
      const failResult = recordFailedLoginAttempt(normalizedEmail, assignedRole);
      if (failResult.locked) {
        return res.status(423).json({
          error: `Account locked after ${MAX_FAILED_LOGIN_ATTEMPTS} consecutive wrong password attempts. Please wait 15 minutes or reset your password via email.`,
          locked: true,
          locked_until: failResult.lockedUntil,
          retry_after_seconds: failResult.retryAfterSeconds,
          attempts_remaining: 0,
          attempts: failResult.attempts
        });
      }
      return res.status(401).json({
        error: `Incorrect password. ${failResult.remainingAttempts} ${failResult.remainingAttempts === 1 ? 'attempt' : 'attempts'} remaining before temporary 15-minute lock.`,
        locked: false,
        attempts_remaining: failResult.remainingAttempts,
        attempts: failResult.attempts
      });
    };

    const registered = registeredUsers.get(normalizedEmail);

    if (registered) {
      if (password !== registered.password) {
        return sendWrongPasswordResponse();
      }
      if (!registered.verified) {
        return res.status(200).json({
          success: false,
          error: 'Account pending email verification. Please enter the 6-digit confirmation code sent to your email to activate your account.',
          requires_verification: true,
          email: registered.email
        });
      }
      failedLoginAttempts.delete(normalizedEmail);
      return res.json({
        success: true,
        token: `mock-${registered.role.toLowerCase()}-token-${registered.id}`,
        user: { id: registered.id, email: registered.email, name: registered.name, role: registered.role }
      });
    }

    if (updatedUserPasswords.has(normalizedEmail)) {
      const savedPass = updatedUserPasswords.get(normalizedEmail);
      if (password !== savedPass) {
        return sendWrongPasswordResponse();
      }
      failedLoginAttempts.delete(normalizedEmail);
    } else if (DEMO_PASSWORDS[normalizedEmail]) {
      if (password !== DEMO_PASSWORDS[normalizedEmail].password) {
        return sendWrongPasswordResponse();
      }
      failedLoginAttempts.delete(normalizedEmail);
    } else {
      return sendWrongPasswordResponse();
    }

    if (assignedRole === 'VERIFIER' || normalizedEmail === 'verifier@sorsu.edu.ph') {
      return res.json({
        success: true,
        token: 'mock-verifier-jwt-token',
        user: { email: normalizedEmail, name: 'Engr. Technologia (Lead Verifier)', role: 'VERIFIER' }
      });
    }

    if (assignedRole === 'OWNER' || normalizedEmail.includes('owner') || normalizedEmail.includes('bulanowner.com')) {
      const foundOwner = owners.find(o => o.email.toLowerCase() === normalizedEmail);
      const owner = foundOwner || {
        id: `owner-${Date.now()}`,
        name: normalizedEmail.split('@')[0],
        email: normalizedEmail,
        contact_information: '09123456789',
        created_at: new Date().toISOString()
      };
      if (!foundOwner) {
        owners.push(owner);
      }
      return res.json({
        success: true,
        token: `mock-owner-token-${owner.id}`,
        user: { id: owner.id, email: owner.email, name: owner.name, role: 'OWNER' }
      });
    }

    // Default / Student
    return res.json({
      success: true,
      token: 'mock-student-token',
      user: { email: normalizedEmail, name: normalizedEmail.split('@')[0], role: 'STUDENT' }
    });
  });

  // In-memory verification codes storage for Google & Brevo email authentication
  interface GoogleVerificationRecord {
    code: string;
    email: string;
    role: string;
    expiresAt: number;
  }
  const googleVerificationCodes = new Map<string, GoogleVerificationRecord>();

  function formatBrevoDispatchError(status: number, errBody: string, senderEmail: string): { httpStatus: number; error: string } {
    let brevoDetail = '';
    try {
      const parsed = JSON.parse(errBody);
      brevoDetail = parsed.message || parsed.code || '';
    } catch {
      brevoDetail = errBody || '';
    }

    if (status === 401 && /unrecognised ip|authorised_ips/i.test(brevoDetail)) {
      const ipMatch = brevoDetail.match(/address\s+([^\s.]+)/i);
      const detectedIp = ipMatch ? ipMatch[1] : 'server outbound IP';
      return {
        httpStatus: 200,
        error: `Brevo blocked email delivery from unrecognized server IP (${detectedIp}). Please authorize 2600:1900:0:3e02::1801 and 34.96.48.145 (or disable IP restriction) at https://app.brevo.com/security/authorised_ips`
      };
    }

    if (status === 401 || status === 403) {
      return {
        httpStatus: 200,
        error: `Brevo authorization error (${status})${brevoDetail ? `: ${brevoDetail}` : ''}. Verify BREVO_API_KEY and sender (${senderEmail}).`
      };
    }

    return {
      httpStatus: 200,
      error: `Brevo API error (${status})${brevoDetail ? `: ${brevoDetail}` : ''}. Unable to deliver email right now.`
    };
  }

  // Send Google verification code strictly via Email (Brevo) without exposing code in response
  app.post('/api/auth/google/send-code', async (req, res) => {
    const { email, role } = req.body;
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'Valid email address is required.' });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address (e.g. jgicanal@sorsu.edu.ph).' });
    }

    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL || 'support@ssubulan-housing.edu.ph';

    if (!apiKey || apiKey === 'xkeysib-your-brevo-api-key-here') {
      return res.status(400).json({
        error: 'Brevo email service is not configured. Please set BREVO_API_KEY on the server to send verification codes via email.'
      });
    }

    // Generate 6-digit verification code
    const code = crypto.randomInt(100000, 1000000).toString();
    const assignedRole = role || (trimmedEmail.includes('verifier') ? 'VERIFIER' : trimmedEmail.includes('owner') || trimmedEmail.includes('bulanowner.com') ? 'OWNER' : 'STUDENT');

    // Save with 10-minute validity
    googleVerificationCodes.set(trimmedEmail, {
      code,
      email: trimmedEmail,
      role: assignedRole,
      expiresAt: Date.now() + 10 * 60 * 1000
    });

    try {
      const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': apiKey,
          'Content-Type': 'application/json',
          'accept': 'application/json'
        },
        body: JSON.stringify({
          sender: { name: 'SSU Bulan Housing Verification', email: senderEmail },
          to: [{ email: trimmedEmail }],
          subject: `${code} is your Google Sign-In Verification Code - SSU Bulan Housing`,
          htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e4e4e7; border-radius: 16px;">
              <div style="text-align: center; margin-bottom: 20px;">
                <h2 style="color: #800000; margin: 0;">Sorsogon State University - Bulan Campus</h2>
                <p style="color: #71717a; font-size: 13px; margin: 4px 0 0 0;">Verified Boarding House & Housing Portal</p>
              </div>
              <p style="color: #27272a; font-size: 14px;">Hello,</p>
              <p style="color: #27272a; font-size: 14px; line-height: 1.5;">You requested a Google Sign-In verification code. Enter this code to confirm your email and log in:</p>
              <div style="text-align: center; margin: 24px 0;">
                <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #800000; background: #fef3c7; padding: 12px 24px; border-radius: 12px; border: 1px solid #fde68a;">
                  ${code}
                </span>
              </div>
              <p style="color: #71717a; font-size: 12px;">This code is valid for 10 minutes. If you did not request this login, please ignore this email.</p>
              <hr style="border: none; border-top: 1px solid #e4e4e7; margin: 20px 0;" />
              <p style="color: #a1a1aa; font-size: 11px; text-align: center;">SSU Bulan Campus Housing Office • Bulan, Sorsogon</p>
            </div>
          `
        })
      });

      if (!brevoRes.ok) {
        const errBody = await brevoRes.text();
        googleVerificationCodes.delete(trimmedEmail);
        const formatted = formatBrevoDispatchError(brevoRes.status, errBody, senderEmail);
        console.warn('Brevo Google verification dispatch warning:', brevoRes.status, formatted.error);
        return res.status(formatted.httpStatus).json({
          success: false,
          error: formatted.error
        });
      }
    } catch (brevoErr: any) {
      googleVerificationCodes.delete(trimmedEmail);
      console.warn('Brevo API network warning:', brevoErr?.message || brevoErr);
      return res.status(200).json({
        success: false,
        error: 'Unable to reach Brevo email service. Please try again in a moment.'
      });
    }

    return res.json({
      success: true,
      message: `A 6-digit verification code has been sent to ${trimmedEmail}. Please check your inbox and spam folder.`,
      email: trimmedEmail,
      role: assignedRole,
      brevo_delivered: true,
      expires_in_seconds: 600
    });
  });

  // Verify code sent to email and authenticate user
  app.post('/api/auth/google/verify-code', (req, res) => {
    const { email, code, role } = req.body;
    if (!email || !code) {
      return res.status(400).json({ error: 'Email and 6-digit verification code are required.' });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedCode = String(code).trim();
    const record = googleVerificationCodes.get(trimmedEmail);

    if (!record) {
      return res.status(400).json({ error: 'No active verification code found for this email. Please request a new code.' });
    }

    if (Date.now() > record.expiresAt) {
      googleVerificationCodes.delete(trimmedEmail);
      return res.status(400).json({ error: 'Verification code has expired. Please request a new code.' });
    }

    if (record.code !== trimmedCode) {
      return res.status(400).json({ error: 'Incorrect verification code. Please check your email and try again.' });
    }

    // Success - consume code
    googleVerificationCodes.delete(trimmedEmail);

    const assignedRole = role || record.role || (trimmedEmail.includes('verifier') ? 'VERIFIER' : trimmedEmail.includes('owner') || trimmedEmail.includes('bulanowner.com') ? 'OWNER' : 'STUDENT');

    let name = trimmedEmail.split('@')[0];
    if (trimmedEmail === 'jgicanal@sorsu.edu.ph') {
      name = 'John Gicanal (SSU Student)';
    } else if (trimmedEmail === 'maria@bulanowner.com') {
      name = 'Aling Maria Gicanal';
    } else if (trimmedEmail === 'verifier@sorsu.edu.ph') {
      name = 'Engr. Technologia (Lead Verifier)';
    } else {
      name = name.charAt(0).toUpperCase() + name.slice(1);
    }

    const token = `google-verified-${assignedRole.toLowerCase()}-${Date.now()}`;

    return res.json({
      success: true,
      token,
      user: {
        email: trimmedEmail,
        name,
        role: assignedRole
      },
      message: 'Google email successfully confirmed and authenticated.'
    });
  });

  // Brevo Authentication & Google Sign-In Integration (Direct Legacy Compatibility)
  app.post('/api/auth/brevo', async (req, res) => {
    const { email, name, provider } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required for Brevo authentication' });
    }

    const apiKey = process.env.BREVO_API_KEY;
    const role = email.includes('verifier') ? 'VERIFIER' : email.includes('owner') ? 'OWNER' : 'STUDENT';

    res.json({
      success: true,
      provider: provider || 'google',
      brevo_authenticated: Boolean(apiKey && apiKey !== 'xkeysib-your-brevo-api-key-here'),
      token: `mock-brevo-${role.toLowerCase()}-token-${Date.now()}`,
      user: {
        email,
        name: name || email.split('@')[0],
        role
      },
      message: 'Successfully authenticated via Brevo & Google secure sign-in.'
    });
  });

  // In-memory storage for password reset tokens
  interface PasswordResetRecord {
    token: string;
    email: string;
    role: string;
    expiresAt: number;
  }
  const passwordResetTokens = new Map<string, PasswordResetRecord>();

  app.post('/api/auth/forgot-password', async (req, res) => {
    const { email, role } = req.body;
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'Email address is required.' });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const assignedRole = role || (
      trimmedEmail.includes('verifier') ? 'VERIFIER' :
      trimmedEmail.includes('owner') || trimmedEmail.includes('bulanowner.com') ? 'OWNER' :
      'STUDENT'
    );

    const token = crypto.randomBytes(24).toString('hex');
    passwordResetTokens.set(token, {
      token,
      email: trimmedEmail,
      role: assignedRole,
      expiresAt: Date.now() + 30 * 60 * 1000 // 30 minutes
    });

    const configuredAppUrl = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL' && /^https?:\/\//i.test(process.env.APP_URL)
      ? process.env.APP_URL.replace(/\/$/, '')
      : `${req.headers['x-forwarded-proto'] || req.protocol}://${req.get('host')}`;

    const resetLink = `${configuredAppUrl}/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(trimmedEmail)}&role=${encodeURIComponent(assignedRole)}`;

    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL || 'support@ssubulan-housing.edu.ph';
    let emailDispatchedViaBrevo = false;

    if (apiKey && apiKey !== 'xkeysib-your-brevo-api-key-here') {
      try {
        const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': apiKey,
            'Content-Type': 'application/json',
            'accept': 'application/json'
          },
          body: JSON.stringify({
            sender: { name: 'SSU Bulan Housing Recovery', email: senderEmail },
            to: [{ email: trimmedEmail }],
            subject: 'Reset Your Password - SSU Bulan Campus Housing Portal',
            htmlContent: `
              <div style="font-family: Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 28px; border: 1px solid #e4e4e7; border-radius: 16px; background: #ffffff;">
                <div style="text-align: center; margin-bottom: 24px;">
                  <h2 style="color: #800000; margin: 0;">Sorsogon State University - Bulan Campus</h2>
                  <p style="color: #71717a; font-size: 13px; margin: 6px 0 0 0;">Verified Boarding House & Housing Portal</p>
                </div>
                <p style="color: #27272a; font-size: 14px;">Hello,</p>
                <p style="color: #27272a; font-size: 14px; line-height: 1.6;">
                  We received a request to reset the password for your <strong>${escapeHtml(assignedRole)}</strong> account (${escapeHtml(trimmedEmail)}). Click the button below to choose a new password:
                </p>
                <div style="text-align: center; margin: 28px 0;">
                  <a href="${resetLink}" style="display: inline-block; background: #800000; color: #fde68a; font-weight: bold; font-size: 14px; text-decoration: none; padding: 14px 28px; border-radius: 12px;">
                    Reset My Password
                  </a>
                </div>
                <p style="color: #52525b; font-size: 12px; line-height: 1.5;">
                  Or copy and paste this link into your browser:<br />
                  <a href="${resetLink}" style="color: #2563eb; word-break: break-all;">${escapeHtml(resetLink)}</a>
                </p>
                <p style="color: #71717a; font-size: 12px; margin-top: 20px;">
                  This recovery link will expire in 30 minutes. If you did not request a password reset, you can safely ignore this email.
                </p>
                <hr style="border: none; border-top: 1px solid #e4e4e7; margin: 22px 0;" />
                <p style="color: #a1a1aa; font-size: 11px; text-align: center;">SSU Bulan Campus Housing Office • Bulan, Sorsogon</p>
              </div>
            `
          })
        });

        if (brevoRes.ok) {
          emailDispatchedViaBrevo = true;
        } else {
          const errBody = await brevoRes.text();
          const formatted = formatBrevoDispatchError(brevoRes.status, errBody, senderEmail);
          console.warn('Brevo password recovery dispatch warning:', brevoRes.status, formatted.error);
          return res.status(formatted.httpStatus).json({
            success: false,
            error: formatted.error
          });
        }
      } catch (brevoErr: any) {
        console.warn('Brevo password recovery network warning:', brevoErr?.message || brevoErr);
        return res.status(200).json({
          success: false,
          error: 'Unable to reach Brevo SMTP API service. Please try again in a moment.'
        });
      }
    }

    recordServerAuditLog({
      actor_email: trimmedEmail,
      actor_name: trimmedEmail.split('@')[0],
      actor_role: assignedRole,
      action: 'PASSWORD_RESET_REQUESTED',
      entity_type: 'account',
      entity_id: trimmedEmail,
      details: { brevo_delivered: emailDispatchedViaBrevo, role: assignedRole }
    });

    return res.json({
      success: true,
      email: trimmedEmail,
      role: assignedRole,
      brevo_delivered: emailDispatchedViaBrevo,
      preview_reset_link: emailDispatchedViaBrevo ? undefined : resetLink,
      message: emailDispatchedViaBrevo
        ? `A secure password reset link has been sent to ${trimmedEmail} via Brevo. Please check your inbox and spam folder.`
        : `Password reset link generated for ${trimmedEmail}. (Add your BREVO_API_KEY to .env to deliver real emails.)`
    });
  });

  app.get('/api/auth/reset-password/validate', (req, res) => {
    const token = typeof req.query.token === 'string' ? req.query.token : '';
    const email = typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';

    if (!token) {
      return res.status(400).json({ valid: false, error: 'Missing password reset token.' });
    }

    const record = passwordResetTokens.get(token);
    if (!record) {
      return res.status(400).json({ valid: false, error: 'Invalid or already used password reset link. Please request a new one.' });
    }
    if (email && record.email !== email) {
      return res.status(400).json({ valid: false, error: 'Reset token does not match the provided email address.' });
    }
    if (Date.now() > record.expiresAt) {
      passwordResetTokens.delete(token);
      return res.status(400).json({ valid: false, error: 'This password reset link has expired. Please request a new one.' });
    }

    return res.json({
      valid: true,
      email: record.email,
      role: record.role,
      expires_in_seconds: Math.max(0, Math.floor((record.expiresAt - Date.now()) / 1000))
    });
  });

  app.post('/api/auth/reset-password', async (req, res) => {
    const { email, token, new_password } = req.body || {};
    if (!email || !new_password) {
      return res.status(400).json({ error: 'Email and new password are required.' });
    }

    const trimmedEmail = String(email).trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    if (!strongPasswordRegex.test(String(new_password))) {
      return res.status(400).json({ error: 'Password must be at least 8 characters and include at least one number and one special character.' });
    }

    if (!token || typeof token !== 'string') {
      return res.status(400).json({ error: 'A valid password reset token is required. Please request a reset email first.' });
    }

    const record = passwordResetTokens.get(token);
    if (!record) {
      return res.status(400).json({ error: 'Invalid or already used password reset link. Please request a new one.' });
    }
    if (record.email !== trimmedEmail) {
      return res.status(400).json({ error: 'Reset token does not match the provided email address.' });
    }
    if (Date.now() > record.expiresAt) {
      passwordResetTokens.delete(token);
      return res.status(400).json({ error: 'This password reset link has expired. Please request a new one.' });
    }
    passwordResetTokens.delete(token);

    updatedUserPasswords.set(trimmedEmail, String(new_password));
    failedLoginAttempts.delete(trimmedEmail);
    const existingRegistered = registeredUsers.get(trimmedEmail);
    if (existingRegistered) {
      existingRegistered.password = String(new_password);
    }

    let brevoNotified = false;
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL || 'support@ssubulan-housing.edu.ph';
    if (apiKey && apiKey !== 'xkeysib-your-brevo-api-key-here') {
      try {
        const confirmRes = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': apiKey,
            'Content-Type': 'application/json',
            'accept': 'application/json'
          },
          body: JSON.stringify({
            sender: { name: 'SSU Bulan Housing Security', email: senderEmail },
            to: [{ email: trimmedEmail }],
            subject: 'Security Notice: Your Password Was Updated - SSU Bulan Housing',
            htmlContent: `
              <div style="font-family: Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 28px; border: 1px solid #e4e4e7; border-radius: 16px; background: #ffffff;">
                <div style="text-align: center; margin-bottom: 20px;">
                  <h2 style="color: #800000; margin: 0;">Sorsogon State University - Bulan Campus</h2>
                  <p style="color: #71717a; font-size: 13px; margin: 6px 0 0 0;">Account Security Notification</p>
                </div>
                <p style="color: #27272a; font-size: 14px;">Hello,</p>
                <p style="color: #27272a; font-size: 14px; line-height: 1.6;">
                  This is a security confirmation that the password for your <strong>${escapeHtml(record.role)}</strong> account (<strong>${escapeHtml(trimmedEmail)}</strong>) was successfully updated on ${escapeHtml(new Date().toLocaleString('en-PH', { timeZone: 'Asia/Manila' }))}.
                </p>
                <p style="color: #71717a; font-size: 12px; margin-top: 16px;">
                  If you did not authorize this change, please contact the SSU Bulan Campus Housing Office immediately.
                </p>
                <hr style="border: none; border-top: 1px solid #e4e4e7; margin: 22px 0;" />
                <p style="color: #a1a1aa; font-size: 11px; text-align: center;">SSU Bulan Campus Housing Office • Bulan, Sorsogon</p>
              </div>
            `
          })
        });
        if (confirmRes.ok) {
          brevoNotified = true;
        }
      } catch (confirmErr: any) {
        console.warn('Brevo password change confirmation notice failed:', confirmErr?.message || confirmErr);
      }
    }

    recordServerAuditLog({
      actor_email: trimmedEmail,
      actor_name: existingRegistered?.name || trimmedEmail.split('@')[0],
      actor_role: record.role,
      action: 'PASSWORD_RESET_COMPLETED',
      entity_type: 'account',
      entity_id: trimmedEmail,
      details: { brevo_notified: brevoNotified, role: record.role }
    });

    res.json({
      success: true,
      brevo_notified: brevoNotified,
      message: brevoNotified
        ? 'Password has been successfully updated and a security confirmation email was sent via Brevo. You may now sign in with your new credentials.'
        : 'Password has been successfully updated. You may now sign in with your new credentials.'
    });
  });

  app.post('/api/reset-all', (req, res) => {
    owners = [
      {
        id: 'owner-1',
        name: 'Sj5 Boarding House Management',
        email: 'maria@bulanowner.com',
        contact_information: '0995 934 5667',
        created_at: new Date(Date.now() - 30 * 86400000).toISOString()
      },
      {
        id: 'owner-2',
        name: 'Gutierrez Boarding Houses',
        email: 'juanico@bulanowner.com',
        contact_information: '0918 765 4321',
        created_at: new Date(Date.now() - 25 * 86400000).toISOString()
      },
      {
        id: 'owner-3',
        name: 'Valmariz Boarding House',
        email: 'corp@bulanowner.com',
        contact_information: '0917 348 9832',
        created_at: new Date(Date.now() - 15 * 86400000).toISOString()
      },
      {
        id: 'owner-4',
        name: 'Rosa Habagat',
        email: 'rosa@bulanowner.com',
        contact_information: '0915 444 3322',
        created_at: new Date(Date.now() - 5 * 86400000).toISOString()
      }
    ];

    listings = [
      {
        id: 'list-1',
        owner_id: 'owner-1',
        verified_by: 'Verifier Engr. Technologia',
        name: 'Sj5 Boarding House',
        description: 'Condominium-style bedspacer accommodation specifically for ladies along Gillego Street, Barangay Obrero, Bulan, 4706 Sorsogon. Includes on-site and free street parking in a convenient residential setting.',
        monthly_price: 1500,
        address: 'Gillego Street, Barangay Obrero, Bulan, 4706 Sorsogon',
        latitude: 12.66916,
        longitude: 123.87919,
        facilities: ['Ladies Only Bedspace', 'Parking', 'Free Street Parking'],
        status: 'VERIFIED',
        submitted_at: new Date(Date.now() - 20 * 86400000).toISOString(),
        verified_at: new Date(Date.now() - 19 * 86400000).toISOString(),
        updated_at: new Date(Date.now() - 2 * 86400000).toISOString(),
        photos: [
          '/assets/images/student_room_interior_1793166105502.jpg',
          '/assets/images/bulan_boarding_hero_1793166105471.jpg'
        ],
        owner: owners[0],
        verification_checklist: {
          price_checked: true,
          photos_checked: true,
          availability_checked: true,
          notes: 'Personally inspected by verifier at Gillego Street, Barangay Obrero. Verified ladies bedspacer rooms, on-site parking, and free street parking.',
          verifier_name: 'Engr. Technologia (Lead Verifier)',
          created_at: new Date(Date.now() - 19 * 86400000).toISOString()
        }
      },
      {
        id: 'list-2',
        owner_id: 'owner-2',
        verified_by: 'Verifier Engr. Technologia',
        name: 'Gutierrez Boarding Houses',
        description: 'Residential student housing complex at Purok 2, Barangay Managa-naga, Bulan, 4706 Sorsogon. Located within walking distance or a short tricycle ride to downtown Bulan and SorSU Bulan Campus.',
        monthly_price: 1800,
        address: 'Purok 2, Barangay Managa-naga, Bulan, 4706 Sorsogon',
        latitude: 12.6724,
        longitude: 123.8782,
        facilities: ['Study Area', 'Kitchen Access', 'Laundry Area', 'Water Included'],
        status: 'VERIFIED',
        submitted_at: new Date(Date.now() - 15 * 86400000).toISOString(),
        verified_at: new Date(Date.now() - 14 * 86400000).toISOString(),
        updated_at: new Date(Date.now() - 5 * 86400000).toISOString(),
        photos: [
          '/assets/images/bulan_boarding_hero_1793166105471.jpg',
          '/assets/images/student_room_interior_1793166105502.jpg'
        ],
        owner: owners[1],
        verification_checklist: {
          price_checked: true,
          photos_checked: true,
          availability_checked: true,
          notes: 'Verified residential student complex in Purok 2, Barangay Managa-naga. Accessible to downtown Bulan and SorSU by walk or short tricycle ride.',
          verifier_name: 'Engr. Technologia (Lead Verifier)',
          created_at: new Date(Date.now() - 14 * 86400000).toISOString()
        }
      },
      {
        id: 'list-3',
        owner_id: 'owner-3',
        verified_by: 'Verifier Prof. Sorsu',
        name: 'Valmariz Boarding House',
        description: 'Student dormitory at Zone 8, Bulan, 4706 Sorsogon within walking distance to SorSU Bulan Campus. Accepts both male and female boarders and includes free Wi-Fi and water.',
        monthly_price: 1600,
        address: 'Zone 8, Bulan, 4706 Sorsogon (walking distance to SorSU Bulan Campus)',
        latitude: 12.66578,
        longitude: 123.88175,
        facilities: ['Wi-Fi', 'Water Included', 'Male & Female Accepted', 'Study Area'],
        status: 'VERIFIED',
        submitted_at: new Date(Date.now() - 10 * 86400000).toISOString(),
        verified_at: new Date(Date.now() - 9 * 86400000).toISOString(),
        updated_at: new Date(Date.now() - 3 * 86400000).toISOString(),
        photos: [
          '/assets/images/student_room_interior_1793166105502.jpg'
        ],
        owner: owners[2],
        verification_checklist: {
          price_checked: true,
          photos_checked: true,
          availability_checked: true,
          notes: 'Verified student dormitory in Zone 8 (Zone VIII Poblacion) within walking distance to SorSU Bulan Campus. Confirmed free Wi-Fi and water.',
          verifier_name: 'Prof. Sorsu',
          created_at: new Date(Date.now() - 9 * 86400000).toISOString()
        }
      }
    ];

    inquiries = [];
    auditLogs = createInitialAuditLogs();
    failedLoginAttempts.clear();

    res.json({ success: true, message: 'All accounts and application data have been successfully reset.' });
  });

  app.get('/api/verifier/stats', (req, res) => {
    const stats = {
      pending: listings.filter(l => l.status === 'AWAITING_VERIFICATION').length,
      verified: listings.filter(l => l.status === 'VERIFIED').length,
      rejected: listings.filter(l => l.status === 'REJECTED').length,
      reserved: listings.filter(l => l.status === 'RESERVED').length,
      taken: listings.filter(l => l.status === 'TAKEN').length,
      expired: listings.filter(l => l.status === 'EXPIRED').length,
      total_inquiries: inquiries.length
    };
    res.json(stats);
  });

  app.post('/api/verifier/listings/:id/review', (req, res) => {
    const { id } = req.params;
    const { action, price_checked, photos_checked, availability_checked, notes, rejection_reason, verifier_name } = req.body;

    const listing = listings.find(l => l.id === id);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (action === 'APPROVE') {
      listing.status = 'VERIFIED';
      listing.verified_at = new Date().toISOString();
      listing.verified_by = verifier_name || 'Authorized Verifier SSU Bulan';
      listing.rejection_reason = undefined;
      listing.verification_checklist = {
        price_checked: Boolean(price_checked),
        photos_checked: Boolean(photos_checked),
        availability_checked: Boolean(availability_checked),
        notes: notes || 'Approved after physical inspection.',
        verifier_name: verifier_name || 'Authorized Verifier SSU Bulan',
        created_at: new Date().toISOString()
      };
    } else if (action === 'REJECT') {
      if (!rejection_reason) {
        return res.status(400).json({ error: 'Rejection reason is required when rejecting a listing' });
      }
      listing.status = 'REJECTED';
      listing.rejection_reason = rejection_reason;
      listing.verified_by = verifier_name || 'Authorized Verifier SSU Bulan';
      listing.verification_checklist = {
        price_checked: Boolean(price_checked),
        photos_checked: Boolean(photos_checked),
        availability_checked: Boolean(availability_checked),
        notes: notes || 'Rejected during verification review.',
        verifier_name: verifier_name || 'Authorized Verifier SSU Bulan',
        created_at: new Date().toISOString()
      };
    } else {
      return res.status(400).json({ error: 'Invalid review action' });
    }

    listing.updated_at = new Date().toISOString();
    recordServerAuditLog({
      actor_email: 'verifier@sorsu.edu.ph',
      actor_name: listing.verified_by || 'Authorized Verifier SSU Bulan',
      actor_role: 'VERIFIER',
      action: action === 'APPROVE' ? 'LISTING_APPROVED' : 'LISTING_REJECTED',
      entity_type: 'listing',
      entity_id: listing.id,
      details: {
        listing_name: listing.name,
        new_status: listing.status,
        rejection_reason: listing.rejection_reason
      }
    });
    res.json(listing);
  });

  app.patch('/api/verifier/listings/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['AWAITING_VERIFICATION', 'VERIFIED', 'REJECTED', 'RESERVED', 'TAKEN', 'EXPIRED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const listing = listings.find(l => l.id === id);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const previousStatus = listing.status;
    listing.status = status;
    listing.updated_at = new Date().toISOString();
    recordServerAuditLog({
      actor_email: 'verifier@sorsu.edu.ph',
      actor_name: listing.verified_by || 'Authorized Verifier SSU Bulan',
      actor_role: 'VERIFIER',
      action: 'LISTING_STATUS_UPDATED',
      entity_type: 'listing',
      entity_id: listing.id,
      details: {
        listing_name: listing.name,
        previous_status: previousStatus,
        new_status: status
      }
    });
    res.json(listing);
  });

  interface ServerStudentReview {
    id: string;
    listing_id: string;
    student_name: string;
    student_program?: string;
    verified_student: boolean;
    stay_period?: string;
    rating: number;
    cleanliness_rating: number;
    safety_rating: number;
    responsiveness_rating: number;
    comment: string;
    created_at: string;
  }

  let listingReviews: ServerStudentReview[] = [
    {
      id: 'rev-list1-1',
      listing_id: 'list-1',
      student_name: 'Maria Clara M.',
      student_program: 'BSED Mathematics · 3rd Year',
      verified_student: true,
      stay_period: '1st Sem 2026–2027',
      rating: 5,
      cleanliness_rating: 5,
      safety_rating: 5,
      responsiveness_rating: 5,
      comment: 'Very clean and secure ladies bedspace along Gillego Street! Common areas and comfort rooms are sanitized regularly and parking is free.',
      created_at: new Date(Date.now() - 4 * 86400000).toISOString()
    },
    {
      id: 'rev-list1-2',
      listing_id: 'list-1',
      student_name: 'Alyssa R.',
      student_program: 'BSBA · 2nd Year',
      verified_student: true,
      stay_period: '2nd Sem 2025–2026',
      rating: 5,
      cleanliness_rating: 5,
      safety_rating: 5,
      responsiveness_rating: 4,
      comment: 'Quiet environment ideal for exam review, friendly management, and very fair ₱1,500 monthly rate.',
      created_at: new Date(Date.now() - 12 * 86400000).toISOString()
    },
    {
      id: 'rev-list2-1',
      listing_id: 'list-2',
      student_name: 'Joshua G.',
      student_program: 'BSIT · 4th Year',
      verified_student: true,
      stay_period: '1st Sem 2026–2027',
      rating: 5,
      cleanliness_rating: 5,
      safety_rating: 4,
      responsiveness_rating: 5,
      comment: 'Spotless kitchen and laundry space! Easy walk or short tricycle ride to downtown Bulan and SorSU Campus.',
      created_at: new Date(Date.now() - 5 * 86400000).toISOString()
    },
    {
      id: 'rev-list2-2',
      listing_id: 'list-2',
      student_name: 'Clarisse D.',
      student_program: 'BS Accountancy · 2nd Year',
      verified_student: true,
      stay_period: '2nd Sem 2025–2026',
      rating: 5,
      cleanliness_rating: 4,
      safety_rating: 5,
      responsiveness_rating: 5,
      comment: 'Consistent water supply and dedicated study corner. Caretaker keeps hallways neat every morning.',
      created_at: new Date(Date.now() - 16 * 86400000).toISOString()
    },
    {
      id: 'rev-list3-1',
      listing_id: 'list-3',
      student_name: 'Mark Anthony B.',
      student_program: 'BSCS · 3rd Year',
      verified_student: true,
      stay_period: '1st Sem 2026–2027',
      rating: 5,
      cleanliness_rating: 5,
      safety_rating: 5,
      responsiveness_rating: 5,
      comment: 'Just a few minutes walk to SorSU Bulan Campus Gate! Free Wi-Fi works smoothly for online quizzes and clean rooms throughout.',
      created_at: new Date(Date.now() - 3 * 86400000).toISOString()
    },
    {
      id: 'rev-list3-2',
      listing_id: 'list-3',
      student_name: 'Kristine Joy P.',
      student_program: 'BSED English · 1st Year',
      verified_student: true,
      stay_period: '1st Sem 2026–2027',
      rating: 4,
      cleanliness_rating: 5,
      safety_rating: 4,
      responsiveness_rating: 5,
      comment: 'Very clean shared kitchen and dorm corridors. Landlord responds right away whenever we message about maintenance.',
      created_at: new Date(Date.now() - 9 * 86400000).toISOString()
    }
  ];

  function computeReviewSummary(items: ServerStudentReview[]) {
    if (items.length === 0) {
      return {
        averageRating: 5,
        averageCleanliness: 5,
        averageSafety: 5,
        averageResponsiveness: 5,
        totalReviews: 0
      };
    }
    const round1 = (sum: number) => Number((sum / items.length).toFixed(1));
    return {
      averageRating: round1(items.reduce((acc, r) => acc + r.rating, 0)),
      averageCleanliness: round1(items.reduce((acc, r) => acc + r.cleanliness_rating, 0)),
      averageSafety: round1(items.reduce((acc, r) => acc + r.safety_rating, 0)),
      averageResponsiveness: round1(items.reduce((acc, r) => acc + r.responsiveness_rating, 0)),
      totalReviews: items.length
    };
  }

  app.get('/api/listings/:id/reviews', (req, res) => {
    const { id } = req.params;
    const filtered = listingReviews
      .filter((r) => r.listing_id === id)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    res.json({
      reviews: filtered,
      summary: computeReviewSummary(filtered)
    });
  });

  app.post('/api/listings/:id/reviews', (req, res) => {
    const { id } = req.params;
    const {
      student_name,
      student_program,
      stay_period,
      rating,
      cleanliness_rating,
      safety_rating,
      responsiveness_rating,
      comment,
      verified_student
    } = req.body || {};

    const cleanComment = typeof comment === 'string' ? comment.trim() : '';
    if (cleanComment.length < 5) {
      return res.status(400).json({ error: 'Please write at least 5 characters in your review comment.' });
    }

    const clampStar = (val: unknown, fallback = 5) => {
      const n = Number(val);
      if (!Number.isFinite(n)) return fallback;
      return Math.min(5, Math.max(1, Math.round(n)));
    };

    const newReview: ServerStudentReview = {
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      listing_id: id,
      student_name: (typeof student_name === 'string' && student_name.trim()) ? student_name.trim().slice(0, 80) : 'SSU Student',
      student_program: typeof student_program === 'string' && student_program.trim() ? student_program.trim().slice(0, 60) : undefined,
      stay_period: typeof stay_period === 'string' && stay_period.trim() ? stay_period.trim().slice(0, 40) : 'Current Academic Year',
      verified_student: verified_student !== false,
      rating: clampStar(rating),
      cleanliness_rating: clampStar(cleanliness_rating),
      safety_rating: clampStar(safety_rating),
      responsiveness_rating: clampStar(responsiveness_rating),
      comment: cleanComment.slice(0, 1000),
      created_at: new Date().toISOString()
    };

    listingReviews = [newReview, ...listingReviews];
    const filtered = listingReviews
      .filter((r) => r.listing_id === id)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    res.status(201).json({
      success: true,
      review: newReview,
      reviews: filtered,
      summary: computeReviewSummary(filtered)
    });
  });

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // Ensure any Express error under /api always returns JSON (never HTML)
  app.use('/api', (err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.warn('API route error:', err?.message || err);
    const status = typeof err?.status === 'number' ? err.status : 500;
    res.status(status).json({ error: err?.message || 'Internal server error' });
  });

  // Serve public assets and legacy /src/assets/images paths cleanly in both production and dev
  app.use('/assets', express.static(path.join(__dirname, 'public', 'assets')));
  app.use('/src/assets/images', express.static(path.join(__dirname, 'public', 'assets', 'images')));
  app.use('/src/assets/images', express.static(path.join(__dirname, 'src', 'assets', 'images')));

  const distPath = path.join(__dirname, 'dist');
  if (process.env.NODE_ENV === 'production' && fs.existsSync(path.join(distPath, 'index.html'))) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer();
