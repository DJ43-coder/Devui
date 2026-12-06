const QC_MOCK_DATA = {
  inspector: {
    name: 'Aarav Sharma',
    initials: 'QI',
    role: 'Quality Inspector',
    shift: 'Morning QC #04'
  },
  kpis: {
    assignedBatches: 3,
    pendingTests: 14,
    completedToday: 27,
    passRate: '92.6%'
  },
  batches: [
    {
      batchId: 'BCH-2026-101',
      componentType: 'BLDC Motor Assembly',
      totalProducts: 12,
      dueDate: '2026-12-04',
      components: [
        { id: 'CMP-101-01', type: 'BLDC Motor', brand: 'LG Electronics', progress: 'SUBMISSION REQUIRED', submitted: false, score: '92/100 (Grade A)' },
        { id: 'CMP-101-02', type: 'BLDC Motor', brand: 'Bosch', progress: 'START', submitted: false, score: 'Pending' },
        { id: 'CMP-101-03', type: 'BLDC Motor', brand: 'Samsung', progress: 'COMPLETED', submitted: true, score: '88/100 (Grade A)' },
        { id: 'CMP-101-04', type: 'BLDC Motor', brand: 'Whirlpool', progress: 'IN PROGRESS', submitted: false, score: 'Stage 2/3' },
        { id: 'CMP-101-05', type: 'BLDC Motor', brand: 'IFB', progress: 'START', submitted: false, score: 'Pending' }
      ]
    },
    {
      batchId: 'BCH-2026-102',
      componentType: 'Inverter Compressor',
      totalProducts: 8,
      dueDate: '2026-12-05',
      components: [
        { id: 'CMP-102-01', type: 'Inverter Compressor', brand: 'Daikin', progress: 'SUBMISSION REQUIRED', submitted: false, score: '95/100 (Grade A)' },
        { id: 'CMP-102-02', type: 'Inverter Compressor', brand: 'Voltas', progress: 'START', submitted: false, score: 'Pending' },
        { id: 'CMP-102-03', type: 'Inverter Compressor', brand: 'Hitachi', progress: 'COMPLETED', submitted: true, score: '79/100 (Grade B)' }
      ]
    },
    {
      batchId: 'BCH-2026-103',
      componentType: 'Main Control PCB',
      totalProducts: 15,
      dueDate: '2026-12-06',
      components: [
        { id: 'CMP-103-01', type: 'Control PCB', brand: 'Samsung', progress: 'START', submitted: false, score: 'Pending' },
        { id: 'CMP-103-02', type: 'Control PCB', brand: 'LG Electronics', progress: 'SUBMISSION REQUIRED', submitted: false, score: '90/100 (Grade A)' }
      ]
    }
  ],
  reports: [
    {
      reportId: 'QCR-8801',
      componentId: 'CMP-101-03',
      batchId: 'BCH-2026-101',
      componentType: 'BLDC Motor',
      brand: 'Samsung',
      rating: '4/5',
      functional: 'PASS',
      electrical: 'PASS',
      status: 'APPROVED',
      inspectedAt: '2026-12-04 09:15'
    },
    {
      reportId: 'QCR-8802',
      componentId: 'CMP-102-03',
      batchId: 'BCH-2026-102',
      componentType: 'Inverter Compressor',
      brand: 'Hitachi',
      rating: '3/5',
      functional: 'RECALIBRATE',
      electrical: 'PASS',
      status: 'PENDING SENIOR QC',
      inspectedAt: '2026-12-04 09:42'
    }
  ]
};
