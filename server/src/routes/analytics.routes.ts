import { Router, Request, Response } from 'express';
import { db } from '../db/connection.js';

const router = Router();

router.get('/dashboard', (req: Request, res: Response) => {
  const { district, include_demo } = req.query;

  let demoFilterReports = '';
  let demoFilterSprings = '';
  const paramsReports: any[] = [];
  const paramsSprings: any[] = [];

  if (include_demo === 'false') {
    demoFilterReports = ' AND is_demo = 0';
    demoFilterSprings = ' AND is_demo = 0';
  }

  let districtFilterReports = '';
  let districtFilterSprings = '';
  if (district && district !== 'ALL') {
    districtFilterReports = ' AND district = ?';
    paramsReports.push(district);
    districtFilterSprings = ' AND district = ?';
    paramsSprings.push(district);
  }

  // 1. Registered springs count
  const totalSprings = (db.prepare(`SELECT COUNT(*) as count FROM springs WHERE 1=1 ${districtFilterSprings} ${demoFilterSprings}`).get(...paramsSprings) as any)?.count || 0;

  // 2. Reports statistics
  const totalReports = (db.prepare(`SELECT COUNT(*) as count FROM reports WHERE 1=1 ${districtFilterReports} ${demoFilterReports}`).get(...paramsReports) as any)?.count || 0;

  const awaitingVerification = (db.prepare(`SELECT COUNT(*) as count FROM reports WHERE review_status = 'Awaiting Verification' ${districtFilterReports} ${demoFilterReports}`).get(...paramsReports) as any)?.count || 0;

  const verifiedNormal = (db.prepare(`SELECT COUNT(*) as count FROM reports WHERE review_status = 'Verified' AND flow_status = 'Normal' ${districtFilterReports} ${demoFilterReports}`).get(...paramsReports) as any)?.count || 0;

  const verifiedTrickling = (db.prepare(`SELECT COUNT(*) as count FROM reports WHERE review_status = 'Verified' AND flow_status = 'Trickling' ${districtFilterReports} ${demoFilterReports}`).get(...paramsReports) as any)?.count || 0;

  const verifiedDry = (db.prepare(`SELECT COUNT(*) as count FROM reports WHERE review_status = 'Verified' AND flow_status = 'Completely Dried' ${districtFilterReports} ${demoFilterReports}`).get(...paramsReports) as any)?.count || 0;

  const urgentReview = (db.prepare(`SELECT COUNT(*) as count FROM reports WHERE (risk_category = 'Critical' OR risk_category = 'High' OR flow_status = 'Completely Dried') AND review_status != 'Rejected' ${districtFilterReports} ${demoFilterReports}`).get(...paramsReports) as any)?.count || 0;

  // 3. Stale observations (>60 days old)
  const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString();
  const staleObservations = (db.prepare(`SELECT COUNT(*) as count FROM reports WHERE observation_timestamp < ? ${districtFilterReports} ${demoFilterReports}`).get(sixtyDaysAgo, ...paramsReports) as any)?.count || 0;

  // 4. District distribution
  const districtDistribution = db.prepare(`
    SELECT district, COUNT(*) as count
    FROM reports
    WHERE 1=1 ${districtFilterReports} ${demoFilterReports}
    GROUP BY district
    ORDER BY count DESC
  `).all(...paramsReports);

  // 5. Flow condition distribution (all reports)
  const flowDistribution = db.prepare(`
    SELECT flow_status, COUNT(*) as count
    FROM reports
    WHERE 1=1 ${districtFilterReports} ${demoFilterReports}
    GROUP BY flow_status
  `).all(...paramsReports);

  // 6. Source type distribution
  const sourceTypeDistribution = db.prepare(`
    SELECT source_type, COUNT(*) as count
    FROM springs
    WHERE 1=1 ${districtFilterSprings} ${demoFilterSprings}
    GROUP BY source_type
  `).all(...paramsSprings);

  // 7. Field inspections metrics
  const pendingInspections = (db.prepare(`SELECT COUNT(*) as count FROM field_visits WHERE status = 'Scheduled'`).get() as any)?.count || 0;
  const completedInspections = (db.prepare(`SELECT COUNT(*) as count FROM field_visits WHERE status = 'Completed'`).get() as any)?.count || 0;

  // 8. Restoration actions metrics
  const activeRestorations = (db.prepare(`SELECT COUNT(*) as count FROM restoration_actions WHERE status = 'In Progress'`).get() as any)?.count || 0;
  const completedRestorations = (db.prepare(`SELECT COUNT(*) as count FROM restoration_actions WHERE status = 'Completed'`).get() as any)?.count || 0;

  // 9. Historical measured water flow trends from verified field visits
  const measuredFlowTrends = db.prepare(`
    SELECT
      v.visit_date,
      v.measured_discharge_lpm,
      v.measurement_method,
      s.name as spring_name,
      s.district
    FROM field_visits v
    JOIN springs s ON v.spring_id = s.id
    WHERE v.measured_discharge_lpm IS NOT NULL
    ORDER BY v.visit_date ASC
  `).all();

  // 10. Check if any demo data is currently included
  const demoReportCount = (db.prepare('SELECT COUNT(*) as count FROM reports WHERE is_demo = 1').get() as any)?.count || 0;

  return res.json({
    metrics: {
      totalSprings,
      totalReports,
      awaitingVerification,
      verifiedNormal,
      verifiedTrickling,
      verifiedDry,
      urgentReview,
      staleObservations,
      pendingInspections,
      completedInspections,
      activeRestorations,
      completedRestorations
    },
    districtDistribution,
    flowDistribution,
    sourceTypeDistribution,
    measuredFlowTrends,
    dataCoverageNotice: {
      isDemoDataIncluded: demoReportCount > 0 && include_demo !== 'false',
      disclaimer: 'Community crowdsourced dataset. Statistics represent voluntarily reported mountain springs in participating Uttarakhand Panchayats and do not claim full statewide hydrogeological coverage.'
    }
  });
});

export default router;
