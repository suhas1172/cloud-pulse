import { Incident } from '../models/Incident.js';
import { User } from '../models/User.js';

const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000);

const buildSeedIncidents = (demoUserId) => [
  {
    title: 'Elevated 504 Gateway Timeouts on EU-West Ingress',
    description:
      'API Gateway nodes in eu-west-1 are returning 504 errors for 14% of checkout requests following a TLS proxy config reload.',
    serviceName: 'API Gateway',
    severity: 'Critical',
    status: 'Investigating',
    assignee: 'Alex Rivera',
    rootCause: 'Upstream keep-alive pool exhaustion during Envoy reload.',
    createdBy: demoUserId,
    createdAt: hoursAgo(2),
    notes: [
      {
        authorName: 'Alex Rivera (SRE Demo)',
        authorId: demoUserId,
        message: 'Paged on-call networking team; rolling back proxy config.',
        createdAt: hoursAgo(1.5),
      },
    ],
  },
  {
    title: 'Primary Postgres Read Replica Replication Lag > 45s',
    description:
      'Read replicas in us-east-1 are lagging behind primary due to a bulk analytics backfill job saturating WAL I/O.',
    serviceName: 'Database Cluster',
    severity: 'Critical',
    status: 'Open',
    assignee: 'Priya Nair',
    rootCause: '',
    createdBy: demoUserId,
    createdAt: hoursAgo(1),
    notes: [
      {
        authorName: 'Alex Rivera (SRE Demo)',
        authorId: demoUserId,
        message: 'Alert triggered by Datadog replica lag monitor.',
        createdAt: hoursAgo(1),
      },
    ],
  },
  {
    title: 'JWT Token Refresh Latency Spike in Auth Service',
    description:
      'P99 latency for /oauth/token rose from 35ms to 920ms after Redis session cluster failover.',
    serviceName: 'Auth Service',
    severity: 'High',
    status: 'Mitigated',
    assignee: 'Marcus Chen',
    rootCause: 'Cold Redis cache after primary node replacement.',
    createdBy: demoUserId,
    createdAt: hoursAgo(8),
    notes: [
      {
        authorName: 'Marcus Chen',
        message: 'Enabled read-from-replica flag; latency trending down to 80ms.',
        createdAt: hoursAgo(6),
      },
    ],
  },
  {
    title: 'Webhook Delivery Queue Backlog Exceeds 50k Messages',
    description:
      'Outbound billing webhook workers are throttled by a downstream partner endpoint returning HTTP 429.',
    serviceName: 'Notification Worker',
    severity: 'High',
    status: 'Investigating',
    assignee: 'Elena Rostova',
    rootCause: 'Missing per-tenant exponential backoff on 429 responses.',
    createdBy: demoUserId,
    createdAt: hoursAgo(5),
    notes: [],
  },
  {
    title: 'Invoice PDF Generation Memory Leak in Billing Engine',
    description:
      'Worker pods are OOMKilling every 4 hours when rendering multi-page enterprise usage statements.',
    serviceName: 'Billing Engine',
    severity: 'High',
    status: 'Resolved',
    assignee: 'Alex Rivera',
    rootCause: 'Unclosed headless Chromium page instances in PDF worker.',
    createdBy: demoUserId,
    createdAt: hoursAgo(36),
    resolvedAt: hoursAgo(31),
    notes: [
      {
        authorName: 'Alex Rivera (SRE Demo)',
        authorId: demoUserId,
        message: 'Deployed v2.14.3 with explicit browser context cleanup.',
        createdAt: hoursAgo(31),
      },
    ],
  },
  {
    title: 'Stale Product Catalog Results in Search Index',
    description:
      'Incremental indexing pipeline skipped 320 SKU updates due to a schema mismatch in category tags.',
    serviceName: 'Search Index',
    severity: 'Medium',
    status: 'Resolved',
    assignee: 'Jordan Lee',
    rootCause: 'Null array field in upstream Kafka event payload.',
    createdBy: demoUserId,
    createdAt: hoursAgo(48),
    resolvedAt: hoursAgo(44),
    notes: [],
  },
  {
    title: 'S3 Presigned URL Signature Mismatch on Mobile Uploads',
    description:
      'iOS clients on v4.2 receive 403 Forbidden when uploading avatars larger than 5MB.',
    serviceName: 'Object Storage',
    severity: 'Medium',
    status: 'Mitigated',
    assignee: 'Priya Nair',
    rootCause: 'Content-Type header mismatch between client and presigner.',
    createdBy: demoUserId,
    createdAt: hoursAgo(14),
    notes: [],
  },
  {
    title: 'ClickHouse Analytics Pipeline Delayed by 20 Minutes',
    description:
      'Hourly rollup materialized views are falling behind during peak UTC traffic window.',
    serviceName: 'Analytics Pipeline',
    severity: 'Medium',
    status: 'Open',
    assignee: 'Unassigned',
    rootCause: '',
    createdBy: demoUserId,
    createdAt: hoursAgo(4),
    notes: [],
  },
  {
    title: 'Intermittent DNS Resolution Failures in Staging Cluster',
    description:
      'CoreDNS pods logged transient SERVFAIL responses for external stripe.com lookups.',
    serviceName: 'API Gateway',
    severity: 'Low',
    status: 'Resolved',
    assignee: 'Marcus Chen',
    rootCause: 'Conntrack table saturation on staging node group.',
    createdBy: demoUserId,
    createdAt: hoursAgo(72),
    resolvedAt: hoursAgo(69),
    notes: [],
  },
  {
    title: 'Audit Log Export CSV Encoding Issue',
    description:
      'Unicode characters in organization names render incorrectly in exported compliance CSVs.',
    serviceName: 'Billing Engine',
    severity: 'Low',
    status: 'Resolved',
    assignee: 'Elena Rostova',
    rootCause: 'Missing UTF-8 BOM header in CSV stream response.',
    createdBy: demoUserId,
    createdAt: hoursAgo(96),
    resolvedAt: hoursAgo(94),
    notes: [],
  },
  {
    title: 'Rate Limiter Redis Key Eviction Warning',
    description:
      'Memory utilization on rate-limit Redis instance reached 84% due to unexpiring IPv6 keys.',
    serviceName: 'Auth Service',
    severity: 'Medium',
    status: 'Resolved',
    assignee: 'Alex Rivera',
    rootCause: 'Missing TTL on sliding-window rate-limit hash keys.',
    createdBy: demoUserId,
    createdAt: hoursAgo(60),
    resolvedAt: hoursAgo(58),
    notes: [],
  },
  {
    title: 'Scheduled Cron Cleanup Job Skipped in ap-south-1',
    description:
      'Orphaned temporary thumbnail objects were not purged during the 02:00 UTC maintenance window.',
    serviceName: 'Object Storage',
    severity: 'Low',
    status: 'Open',
    assignee: 'Jordan Lee',
    rootCause: '',
    createdBy: demoUserId,
    createdAt: hoursAgo(10),
    notes: [],
  },
];

/**
 * Idempotently seeds the demo user and 12 sample cloud incidents.
 */
export const seedDatabase = async () => {
  let demoUser = await User.findOne({ email: 'demo@cloudpulse.dev' });
  if (!demoUser) {
    demoUser = await User.create({
      name: 'Alex Rivera (SRE Demo)',
      email: 'demo@cloudpulse.dev',
      password: 'DemoPassword123!',
      role: 'lead',
    });
    console.log('Created demo user: demo@cloudpulse.dev / DemoPassword123!');
  }

  const existingCount = await Incident.countDocuments();
  if (existingCount === 0) {
    const docs = buildSeedIncidents(demoUser._id);
    await Incident.insertMany(docs);
    console.log(`Seeded ${docs.length} realistic cloud incidents.`);
  } else {
    console.log(`Database already has ${existingCount} incidents. Skipping seed.`);
  }
};
