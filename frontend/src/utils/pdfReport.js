import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function downloadMarketingPdfReport(report) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const biz = report.business || {};
  const score = report.score || {};
  const kpis = report.analytics?.kpis || {};
  const isSim = report.analytics?.is_simulated_data;

  // Header Banner
  doc.setFillColor(11, 17, 36);
  doc.rect(0, 0, 595, 105, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('MarketMate AI — Executive Marketing Report', 40, 44);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(199, 210, 254);
  doc.text(
    `${biz.business_name || 'Business'} (${biz.category || 'Local Business'}) • ${biz.location || ''}`,
    40,
    66
  );
  doc.setFontSize(9);
  doc.text(
    `Generated: ${new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' })}  |  Data Mode: ${
      isSim ? 'Includes Simulated Demo Metrics' : 'User-Recorded Metrics'
    }`,
    40,
    85
  );

  let y = 130;

  // AI Marketing Score Box
  doc.setFillColor(238, 242, 255);
  doc.roundedRect(40, y, 515, 58, 8, 8, 'F');
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`AI Marketing Readiness Score: ${score.total_score ?? 0} / 100 (${score.grade || 'N/A'})`, 56, y + 24);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(score.methodology || '', 56, y + 42, { maxWidth: 485 });

  y += 80;

  // KPI Summary Table
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('Performance KPIs (Last 30 Days)', 40, y);

  autoTable(doc, {
    startY: y + 10,
    theme: 'grid',
    headStyles: { fillColor: [79, 70, 229], textColor: 255 },
    styles: { fontSize: 9, cellPadding: 6 },
    head: [['Total Campaigns', 'Active', 'AI Content', 'Total Reach', 'Engagement Rate', 'Est. Conversions']],
    body: [[
      String(kpis.total_campaigns ?? 0),
      String(kpis.active_campaigns ?? 0),
      String(kpis.total_content_generated ?? 0),
      Number(kpis.total_reach ?? 0).toLocaleString(),
      `${kpis.engagement_rate ?? 0}%`,
      String(kpis.estimated_conversions ?? 0),
    ]],
  });

  y = doc.lastAutoTable.finalY + 24;

  // Campaigns Table
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('Campaign Overview', 40, y);

  autoTable(doc, {
    startY: y + 10,
    theme: 'striped',
    headStyles: { fillColor: [17, 26, 54], textColor: 255 },
    styles: { fontSize: 8.5, cellPadding: 5 },
    head: [['Campaign', 'Platform', 'Status', 'Budget (INR)', 'Reach', 'Conversions']],
    body: (report.campaigns || []).length
      ? report.campaigns.map((c) => [
          c.name,
          c.platform,
          c.status,
          `INR ${Number(c.budget || 0).toLocaleString()}`,
          Number(c.reach || 0).toLocaleString(),
          String(c.conversions || 0),
        ])
      : [['No campaigns created yet', '-', '-', '-', '-', '-']],
  });

  y = doc.lastAutoTable.finalY + 24;

  // AI Recommendations
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('AI Business Recommendations', 40, y);

  autoTable(doc, {
    startY: y + 10,
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241], textColor: 255 },
    styles: { fontSize: 8.5, cellPadding: 5 },
    columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 160 }, 2: { cellWidth: 175 }, 3: { cellWidth: 120 } },
    head: [['Priority', 'Problem Identified', 'Recommended Action', 'Expected Benefit']],
    body: (report.recommendations || []).length
      ? report.recommendations.map((r) => [
          r.priority,
          r.problem_identified,
          r.recommended_action,
          r.expected_benefit,
        ])
      : [['Info', 'No recommendations generated yet', 'Visit AI Recommendations to generate', '-']],
  });

  y = doc.lastAutoTable.finalY + 24;

  // Customer Segments (AI Estimates)
  if (y > 680) {
    doc.addPage();
    y = 44;
  }
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('Customer Segments (AI Estimates)', 40, y);

  autoTable(doc, {
    startY: y + 10,
    theme: 'striped',
    headStyles: { fillColor: [37, 99, 235], textColor: 255 },
    styles: { fontSize: 8.5, cellPadding: 5 },
    head: [['Segment (Estimated)', 'Share %', 'Suggested Strategy']],
    body: (report.segments || []).length
      ? report.segments.map((s) => [s.segment_name, `${s.share_percentage}%`, s.suggested_strategy])
      : [['No segments generated yet', '-', '-']],
  });

  const safeName = (biz.business_name || 'marketmate').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`${safeName}-marketing-report.pdf`);
}
