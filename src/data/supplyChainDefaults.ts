import {
  BusinessLocation,
  LocationStaffAssignment,
  SupplyChainConfig,
  WarehouseStorageZone,
} from '../types';

export const PRIMARY_LOCATION_ID = 'loc-saidpur-hq';
export const DEFAULT_LEGAL_ENTITY_ID = 'chalbari-bd-main';

export const DEFAULT_PRIMARY_LOCATION: BusinessLocation = {
  id: PRIMARY_LOCATION_ID,
  code: 'SDP-HQ-01',
  nameEn: 'Saidpur Flagship Warehouse & HQ',
  nameBn: 'সৈয়দপুর প্রধান গুদাম ও সদর দপ্তর',
  type: 'headquarters',
  legalEntityId: DEFAULT_LEGAL_ENTITY_ID,
  isPrimaryDefault: true,
  address: 'Saidpur Pourashava, Nilphamari, Rangpur',
  contactPhone: '01700000000',
  managerName: 'Central Owner',
  operatingHours: '08:00 - 22:00 (Asia/Dhaka)',
  maxCapacityKg: 50000,
  maxCapacityPackages: 2500,
  storageAreaSqFt: 3200,
  supportedFulfillmentMethods: ['local_home', 'courier', 'store_pickup'],
  associatedDeliveryZones: ['saidpur', 'nationwide'],
  routingPriority: 1,
  rackTrackingEnabled: false,
  active: true,
  openingDate: '2025-01-01',
  createdAt: '2025-01-01T00:00:00.000Z',
  updatedAt: '2025-01-01T00:00:00.000Z',
};

export const DEFAULT_PRIMARY_ZONES: WarehouseStorageZone[] = [
  {
    id: 'zone-sdp-recv',
    locationId: PRIMARY_LOCATION_ID,
    code: 'SDP-RECV',
    name: 'Receiving & Inspection Bay',
    zoneType: 'receiving',
    maxCapacityKg: 10000,
    rackOrBinCodes: [],
  },
  {
    id: 'zone-sdp-bulk',
    locationId: PRIMARY_LOCATION_ID,
    code: 'SDP-BULK',
    name: 'Main Rice Sack Floor',
    zoneType: 'bulk_floor',
    maxCapacityKg: 35000,
    rackOrBinCodes: [],
  },
  {
    id: 'zone-sdp-quar',
    locationId: PRIMARY_LOCATION_ID,
    code: 'SDP-QUAR',
    name: 'Quarantine & Hold Area',
    zoneType: 'quarantine',
    maxCapacityKg: 2500,
    rackOrBinCodes: [],
  },
  {
    id: 'zone-sdp-dmg',
    locationId: PRIMARY_LOCATION_ID,
    code: 'SDP-DMG',
    name: 'Damaged Stock Area',
    zoneType: 'damaged',
    maxCapacityKg: 2500,
    rackOrBinCodes: [],
  },
];

export const DEFAULT_STAFF_ASSIGNMENTS: LocationStaffAssignment[] = [
  {
    id: 'lsa-owner-1',
    staffId: 'tohriyo',
    staffName: 'Owner (Central)',
    role: 'owner',
    locationIds: [PRIMARY_LOCATION_ID],
    canViewFinancials: true,
    active: true,
  },
];

export const DEFAULT_SUPPLY_CHAIN_CONFIG: SupplyChainConfig = {
  singleLocationReconciled: true,
  primaryLocationId: PRIMARY_LOCATION_ID,
  defaultAllocationPolicy: 'fifo',
  autoRoutingEnabled: false,
  splitFulfillmentEnabled: false,
  externalWhatsAppAlertsEnabled: false,
  updatedAt: new Date().toISOString(),
};
