import { DataSensitivity, HubEventCategory, HubEventName, HubEventSeverity } from '../types';

export interface EventRegistryEntry {
  eventName: HubEventName;
  version: '1.0';
  category: HubEventCategory;
  defaultSeverity: HubEventSeverity;
  sensitivity: DataSensitivity;
  description: string;
  legitimatePurpose: string;
  allowedVariables: string[];
}

export const ALLOWED_TEMPLATE_VARIABLES: string[] = [
  'order.number',
  'order.total',
  'order.status',
  'delivery.zone',
  'delivery.status',
  'delivery.method',
  'payment.amount',
  'payment.method',
  'payment.status',
  'report.net_sales',
  'report.gross_profit',
  'report.expenses',
  'report.operating_profit',
  'report.completed_orders',
  'report.outstanding_cod',
  'inventory.available_quantity',
  'inventory.product_name',
  'wholesale.company',
  'customer.reference',
  'security.actor',
  'security.device_masked',
  'customer.first_name',
  'ticket.reference',
  'support.business_hours',
  'support.phone',
  'event.timestamp',
  'event.name',
  'dashboard.link',
];

const SENSITIVE_KEY_PATTERNS = [
  /password/i,
  /passcode/i,
  /otp/i,
  /token/i,
  /secret/i,
  /cookie/i,
  /authorization/i,
  /auth_header/i,
  /api_key/i,
  /apikey/i,
  /credential/i,
  /private_key/i,
];

export function redactSensitiveText(text: string): string {
  return text
    .replace(/(bearer\s+)[a-zA-Z0-9._-]+/gi, '$1[REDACTED]')
    .replace(/(bot\d+:[a-zA-Z0-9_-]+)/g, '[REDACTED_BOT_TOKEN]')
    .replace(/(EAA[a-zA-Z0-9]{15,})/g, '[REDACTED_META_TOKEN]');
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 6) return '***';
  return `${digits.slice(0, 3)}****${digits.slice(-3)}`;
}

export function maskDeviceInfo(info: string): string {
  const clean = redactSensitiveText(info).trim();
  return clean.length > 48 ? `${clean.slice(0, 48)}...` : clean || 'Browser Session';
}

export function sanitizeEventPayload(
  raw: Record<string, string | number | boolean | undefined>,
  forGroupDestination = false
): Record<string, string | number | boolean | undefined> {
  const cleaned: Record<string, string | number | boolean | undefined> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (value === undefined) continue;
    if (SENSITIVE_KEY_PATTERNS.some((rx) => rx.test(key))) {
      continue; // Never store or emit secrets, passwords, OTPs, tokens, or cookies
    }
    if (typeof value === 'string') {
      let safeVal = redactSensitiveText(value.replace(/[<>]/g, ''));
      if (forGroupDestination && /phone|mobile/i.test(key)) {
        safeVal = maskPhone(safeVal);
      }
      if (forGroupDestination && /address|street/i.test(key)) {
        safeVal = '[View full address in Admin]';
      }
      cleaned[key] = safeVal;
    } else {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

function entry(
  eventName: HubEventName,
  category: HubEventCategory,
  defaultSeverity: HubEventSeverity,
  sensitivity: DataSensitivity,
  description: string,
  allowedVariables: string[]
): EventRegistryEntry {
  return {
    eventName,
    version: '1.0',
    category,
    defaultSeverity,
    sensitivity,
    description,
    legitimatePurpose: `Operational notification & audit trail for ${eventName}`,
    allowedVariables: [...allowedVariables, 'event.timestamp', 'event.name', 'dashboard.link'],
  };
}

const ORDER_VARS = ['order.number', 'order.total', 'order.status', 'delivery.zone', 'payment.method', 'payment.status', 'customer.reference'];
const DELIVERY_VARS = ['order.number', 'delivery.zone', 'delivery.status', 'delivery.method'];
const FINANCE_VARS = ['order.number', 'payment.amount', 'payment.method', 'payment.status'];
const SECURITY_VARS = ['security.actor', 'security.device_masked'];
const INVENTORY_VARS = ['inventory.product_name', 'inventory.available_quantity'];
const REPORT_VARS = ['report.net_sales', 'report.gross_profit', 'report.expenses', 'report.operating_profit', 'report.completed_orders', 'report.outstanding_cod'];

export const EVENT_REGISTRY: Record<HubEventName, EventRegistryEntry> = {
  'order.created': entry('order.created', 'orders', 'medium', 'internal', 'New retail or shop order created', ORDER_VARS),
  'order.confirmed': entry('order.confirmed', 'orders', 'low', 'internal', 'Order confirmed by staff', ORDER_VARS),
  'order.cancelled': entry('order.cancelled', 'orders', 'high', 'internal', 'Order cancelled and stock released', ORDER_VARS),
  'order.updated': entry('order.updated', 'orders', 'low', 'internal', 'Order details or status updated', ORDER_VARS),
  'order.completed': entry('order.completed', 'orders', 'low', 'internal', 'Order fulfilled and completed', ORDER_VARS),
  'order.refunded': entry('order.refunded', 'orders', 'high', 'confidential', 'Order refunded to customer', ORDER_VARS),

  'delivery.assigned': entry('delivery.assigned', 'delivery', 'low', 'internal', 'Delivery rider or staff assigned', DELIVERY_VARS),
  'delivery.packed': entry('delivery.packed', 'delivery', 'low', 'internal', 'Order packed for dispatch', DELIVERY_VARS),
  'delivery.dispatched': entry('delivery.dispatched', 'delivery', 'low', 'internal', 'Order handed over to rider/courier', DELIVERY_VARS),
  'delivery.out_for_delivery': entry('delivery.out_for_delivery', 'delivery', 'low', 'internal', 'Order out for final delivery', DELIVERY_VARS),
  'delivery.completed': entry('delivery.completed', 'delivery', 'low', 'internal', 'Delivery completed successfully', DELIVERY_VARS),
  'delivery.failed': entry('delivery.failed', 'delivery', 'high', 'internal', 'Delivery attempt failed', DELIVERY_VARS),
  'delivery.returned': entry('delivery.returned', 'delivery', 'high', 'internal', 'Shipment returned to mill/store', DELIVERY_VARS),
  'courier.tracking_updated': entry('courier.tracking_updated', 'delivery', 'info', 'internal', 'Courier consignment tracking updated', DELIVERY_VARS),

  'payment.received': entry('payment.received', 'finance', 'medium', 'confidential', 'Customer payment recorded', FINANCE_VARS),
  'payment.failed': entry('payment.failed', 'finance', 'high', 'confidential', 'Customer payment verification failed', FINANCE_VARS),
  'expense.recorded': entry('expense.recorded', 'finance', 'low', 'confidential', 'Operating expense recorded', FINANCE_VARS),
  'expense.approved': entry('expense.approved', 'finance', 'medium', 'confidential', 'Operating expense approved & posted', FINANCE_VARS),
  'supplier.payment_completed': entry('supplier.payment_completed', 'finance', 'medium', 'confidential', 'Supplier/mill payment posted', FINANCE_VARS),
  'cod.collected': entry('cod.collected', 'finance', 'low', 'confidential', 'Cash on delivery collected by rider', FINANCE_VARS),
  'cod.settled': entry('cod.settled', 'finance', 'medium', 'confidential', 'COD settlement reconciled in ledger', FINANCE_VARS),
  'cod.discrepancy_detected': entry('cod.discrepancy_detected', 'finance', 'critical', 'restricted', 'COD variance/discrepancy detected', FINANCE_VARS),

  'auth.admin_login': entry('auth.admin_login', 'auth_security', 'high', 'restricted', 'Administrator signed in to CMS', SECURITY_VARS),
  'auth.staff_login': entry('auth.staff_login', 'auth_security', 'medium', 'restricted', 'Staff member signed in', SECURITY_VARS),
  'auth.customer_login': entry('auth.customer_login', 'auth_security', 'info', 'internal', 'Customer account signed in', SECURITY_VARS),
  'auth.login_failed': entry('auth.login_failed', 'auth_security', 'high', 'restricted', 'Failed login attempt detected', SECURITY_VARS),
  'auth.suspicious_login': entry('auth.suspicious_login', 'auth_security', 'critical', 'restricted', 'Repeated failed or suspicious login alert', SECURITY_VARS),
  'auth.password_changed': entry('auth.password_changed', 'auth_security', 'critical', 'restricted', 'Admin or staff password changed', SECURITY_VARS),
  'auth.session_revoked': entry('auth.session_revoked', 'auth_security', 'high', 'restricted', 'Admin/staff session revoked', SECURITY_VARS),
  'security.permission_changed': entry('security.permission_changed', 'auth_security', 'critical', 'restricted', 'Role or permission configuration changed', SECURITY_VARS),

  'customer.registered': entry('customer.registered', 'customer_activity', 'info', 'internal', 'New customer registered', ['customer.reference']),
  'customer.login_succeeded': entry('customer.login_succeeded', 'customer_activity', 'info', 'internal', 'Verified customer login succeeded', ['customer.reference']),
  'customer.logout': entry('customer.logout', 'customer_activity', 'info', 'internal', 'Customer signed out', ['customer.reference']),
  'customer.profile_updated': entry('customer.profile_updated', 'customer_activity', 'info', 'internal', 'Customer updated profile or preferences', ['customer.reference']),
  'customer.returned': entry('customer.returned', 'customer_activity', 'info', 'internal', 'Returning customer session', ['customer.reference']),
  'customer.feedback_submitted': entry('customer.feedback_submitted', 'customer_activity', 'low', 'internal', 'Customer submitted rating or feedback', ['order.number', 'customer.reference']),
  'session.started': entry('session.started', 'customer_activity', 'info', 'public', 'Anonymous or authenticated browsing session started', []),
  'product.viewed': entry('product.viewed', 'customer_activity', 'info', 'public', 'Product detail viewed (aggregated)', ['inventory.product_name']),
  'category.viewed': entry('category.viewed', 'customer_activity', 'info', 'public', 'Rice category page viewed (aggregated)', []),
  'product.searched': entry('product.searched', 'customer_activity', 'info', 'public', 'Catalog search executed (aggregated)', []),
  'cart.item_added': entry('cart.item_added', 'customer_activity', 'info', 'public', 'Item added to shopping cart (aggregated)', ['inventory.product_name']),
  'cart.item_removed': entry('cart.item_removed', 'customer_activity', 'info', 'public', 'Item removed from cart (aggregated)', ['inventory.product_name']),
  'cart.updated': entry('cart.updated', 'customer_activity', 'info', 'public', 'Shopping cart quantity updated (aggregated)', ['order.total']),
  'cart.abandoned': entry('cart.abandoned', 'customer_activity', 'low', 'internal', 'Cart abandoned before checkout', ['order.total']),
  'checkout.started': entry('checkout.started', 'customer_activity', 'info', 'internal', 'Customer started checkout', ['order.total']),
  'checkout.completed': entry('checkout.completed', 'customer_activity', 'low', 'internal', 'Customer completed checkout', ORDER_VARS),

  'inventory.low_stock': entry('inventory.low_stock', 'inventory', 'high', 'internal', 'Available stock dropped to reorder threshold', INVENTORY_VARS),
  'inventory.out_of_stock': entry('inventory.out_of_stock', 'inventory', 'critical', 'internal', 'Available stock reached zero', INVENTORY_VARS),
  'inventory.stock_received': entry('inventory.stock_received', 'inventory', 'low', 'internal', 'Purchase order stock received', INVENTORY_VARS),
  'inventory.adjusted': entry('inventory.adjusted', 'inventory', 'medium', 'internal', 'Manual stock adjustment recorded', INVENTORY_VARS),
  'inventory.damaged': entry('inventory.damaged', 'inventory', 'high', 'internal', 'Damaged sacks recorded in warehouse', INVENTORY_VARS),

  'wholesale.request_created': entry('wholesale.request_created', 'wholesale', 'medium', 'internal', 'New B2B wholesale inquiry received', ['wholesale.company']),
  'wholesale.quote_created': entry('wholesale.quote_created', 'wholesale', 'low', 'internal', 'Wholesale quotation generated', ['wholesale.company', 'order.total']),
  'wholesale.quote_accepted': entry('wholesale.quote_accepted', 'wholesale', 'high', 'internal', 'Wholesale quote accepted by buyer', ['wholesale.company', 'order.total']),
  'wholesale.order_confirmed': entry('wholesale.order_confirmed', 'wholesale', 'high', 'internal', 'Wholesale order confirmed', ORDER_VARS),

  'system.error': entry('system.error', 'system', 'critical', 'restricted', 'Application or API error occurred', []),
  'system.service_unavailable': entry('system.service_unavailable', 'system', 'critical', 'restricted', 'External or database service unavailable', []),
  'backup.completed': entry('backup.completed', 'system', 'low', 'internal', 'System backup exported/verified', []),
  'backup.failed': entry('backup.failed', 'system', 'critical', 'restricted', 'Scheduled backup failed', []),
  'integration.failed': entry('integration.failed', 'system', 'high', 'restricted', 'External provider integration failed', []),
  'automation.failed': entry('automation.failed', 'system', 'high', 'restricted', 'Automation job entered dead-letter queue', []),

  'report.daily': entry('report.daily', 'reports', 'medium', 'confidential', 'Daily 10 PM Asia/Dhaka business report', REPORT_VARS),
  'report.weekly': entry('report.weekly', 'reports', 'medium', 'confidential', 'Weekly management performance report', REPORT_VARS),
  'report.monthly': entry('report.monthly', 'reports', 'medium', 'confidential', 'Monthly P&L and valuation report', REPORT_VARS),

  'support.ticket_created': entry('support.ticket_created', 'support', 'medium', 'internal', 'New customer support ticket created', ['ticket.reference', 'order.number']),
  'support.ticket_assigned': entry('support.ticket_assigned', 'support', 'low', 'internal', 'Support ticket assigned to agent/department', ['ticket.reference']),
  'support.ticket_reassigned': entry('support.ticket_reassigned', 'support', 'low', 'internal', 'Support ticket reassigned', ['ticket.reference']),
  'support.customer_replied': entry('support.customer_replied', 'support', 'medium', 'internal', 'Customer replied to support ticket', ['ticket.reference']),
  'support.staff_replied': entry('support.staff_replied', 'support', 'low', 'internal', 'Support agent replied to customer', ['ticket.reference']),
  'support.priority_changed': entry('support.priority_changed', 'support', 'medium', 'internal', 'Ticket priority updated', ['ticket.reference']),
  'support.status_changed': entry('support.status_changed', 'support', 'low', 'internal', 'Ticket lifecycle status changed', ['ticket.reference']),
  'support.response_overdue': entry('support.response_overdue', 'support', 'high', 'internal', 'Ticket first-response SLA target breached', ['ticket.reference']),
  'support.resolution_overdue': entry('support.resolution_overdue', 'support', 'high', 'internal', 'Ticket resolution SLA target breached', ['ticket.reference']),
  'support.ticket_escalated': entry('support.ticket_escalated', 'support', 'critical', 'internal', 'Support ticket escalated to supervisor/management', ['ticket.reference']),
  'support.ticket_resolved': entry('support.ticket_resolved', 'support', 'low', 'internal', 'Support ticket marked resolved', ['ticket.reference']),
  'support.ticket_closed': entry('support.ticket_closed', 'support', 'info', 'internal', 'Support ticket closed', ['ticket.reference']),
  'support.ticket_reopened': entry('support.ticket_reopened', 'support', 'high', 'internal', 'Resolved ticket reopened by customer', ['ticket.reference']),
  'support.feedback_received': entry('support.feedback_received', 'support', 'low', 'internal', 'Post-resolution CSAT feedback received', ['ticket.reference']),
  'support.quality_issue_reported': entry('support.quality_issue_reported', 'support', 'critical', 'internal', 'Rice quality or contamination complaint reported', ['ticket.reference', 'inventory.product_name']),
  'support.refund_requested': entry('support.refund_requested', 'support', 'high', 'confidential', 'Refund requested via support ticket', ['ticket.reference', 'order.number']),

  'campaign.created': entry('campaign.created', 'marketing', 'info', 'internal', 'Marketing campaign draft created', []),
  'campaign.approved': entry('campaign.approved', 'marketing', 'low', 'internal', 'Marketing campaign approved by owner/manager', []),
  'campaign.scheduled': entry('campaign.scheduled', 'marketing', 'info', 'internal', 'Marketing campaign scheduled', []),
  'campaign.started': entry('campaign.started', 'marketing', 'medium', 'internal', 'Marketing campaign activated', []),
  'campaign.paused': entry('campaign.paused', 'marketing', 'low', 'internal', 'Marketing campaign paused', []),
  'campaign.completed': entry('campaign.completed', 'marketing', 'low', 'internal', 'Marketing campaign completed', []),
  'campaign.budget_threshold_reached': entry('campaign.budget_threshold_reached', 'marketing', 'high', 'confidential', 'Marketing budget threshold reached', []),
  'coupon.created': entry('coupon.created', 'marketing', 'info', 'internal', 'Coupon code created', []),
  'coupon.redeemed': entry('coupon.redeemed', 'marketing', 'low', 'internal', 'Coupon redeemed on verified order', ['order.number']),
  'coupon.expired': entry('coupon.expired', 'marketing', 'info', 'internal', 'Coupon expired', []),
  'discount.activated': entry('discount.activated', 'marketing', 'low', 'internal', 'Automatic discount rule activated', []),
  'discount.expired': entry('discount.expired', 'marketing', 'info', 'internal', 'Automatic discount rule expired', []),
  'cart.recovered': entry('cart.recovered', 'marketing', 'medium', 'internal', 'Abandoned cart recovered into order', ['order.number', 'order.total']),
  'customer.segment_entered': entry('customer.segment_entered', 'marketing', 'info', 'internal', 'Customer entered marketing segment', ['customer.reference']),
  'customer.repeat_purchase_due': entry('customer.repeat_purchase_due', 'marketing', 'info', 'internal', 'Customer eligible for repeat rice reminder', ['customer.reference']),
  'product.restocked': entry('product.restocked', 'marketing', 'low', 'internal', 'Out-of-stock rice product restocked', ['inventory.product_name']),
  'product.price_dropped': entry('product.price_dropped', 'marketing', 'low', 'internal', 'Rice product price reduced', ['inventory.product_name']),
  'referral.completed': entry('referral.completed', 'marketing', 'low', 'internal', 'Qualifying referral order completed', ['order.number']),
  'marketing.report_generated': entry('marketing.report_generated', 'marketing', 'info', 'confidential', 'Scheduled marketing report generated', ['report.net_sales']),

  'loyalty.points_pending': entry('loyalty.points_pending', 'loyalty', 'info', 'internal', 'Loyalty points accrued in pending state awaiting delivery verification', ['customer.reference', 'order.number']),
  'loyalty.points_earned': entry('loyalty.points_earned', 'loyalty', 'low', 'internal', 'Loyalty points released to available balance', ['customer.reference', 'order.number']),
  'loyalty.points_redeemed': entry('loyalty.points_redeemed', 'loyalty', 'low', 'internal', 'Customer redeemed loyalty points on order', ['customer.reference', 'order.number']),
  'loyalty.points_reversed': entry('loyalty.points_reversed', 'loyalty', 'medium', 'internal', 'Loyalty points reversed due to order cancellation or refund', ['customer.reference', 'order.number']),
  'loyalty.points_expired': entry('loyalty.points_expired', 'loyalty', 'info', 'internal', 'Unused loyalty points expired per FIFO schedule', ['customer.reference']),
  'loyalty.tier_upgraded': entry('loyalty.tier_upgraded', 'loyalty', 'low', 'internal', 'Customer membership tier upgraded', ['customer.reference']),
  'loyalty.tier_downgraded': entry('loyalty.tier_downgraded', 'loyalty', 'info', 'internal', 'Customer membership tier adjusted after rolling evaluation', ['customer.reference']),
  'loyalty.reward_claimed': entry('loyalty.reward_claimed', 'loyalty', 'low', 'internal', 'Customer claimed reward catalog voucher/perk', ['customer.reference']),
  'loyalty.manual_adjusted': entry('loyalty.manual_adjusted', 'loyalty', 'high', 'confidential', 'Admin performed manual loyalty points adjustment', ['customer.reference', 'security.actor']),
  'referral.created': entry('referral.created', 'loyalty', 'info', 'internal', 'New customer referral attribution recorded', ['customer.reference']),
  'referral.rejected': entry('referral.rejected', 'loyalty', 'medium', 'internal', 'Referral rejected during anti-abuse review', ['customer.reference']),
  'reorder.reminder_due': entry('reorder.reminder_due', 'loyalty', 'info', 'internal', 'Rice consumption reorder reminder due for customer', ['customer.reference', 'inventory.product_name']),
  'rice_plan.subscribed': entry('rice_plan.subscribed', 'loyalty', 'low', 'internal', 'Customer enrolled in reminder-based Monthly Rice Plan', ['customer.reference']),
  'rice_plan.reminder_sent': entry('rice_plan.reminder_sent', 'loyalty', 'info', 'internal', 'Monthly Rice Plan confirmation reminder prepared', ['customer.reference']),

  'location.created': entry('location.created', 'supply_chain', 'info', 'internal', 'New business location/branch/warehouse registered', []),
  'location.disabled': entry('location.disabled', 'supply_chain', 'medium', 'internal', 'Business location disabled', []),
  'inventory.discrepancy_detected': entry('inventory.discrepancy_detected', 'supply_chain', 'high', 'confidential', 'Physical vs system inventory discrepancy detected at location', ['inventory.product_name']),
  'transfer.requested': entry('transfer.requested', 'supply_chain', 'info', 'internal', 'Inter-location stock transfer requested', ['inventory.product_name']),
  'transfer.approved': entry('transfer.approved', 'supply_chain', 'low', 'internal', 'Inter-location stock transfer approved', []),
  'transfer.dispatched': entry('transfer.dispatched', 'supply_chain', 'medium', 'internal', 'Stock transfer dispatched into in-transit state', []),
  'transfer.received': entry('transfer.received', 'supply_chain', 'low', 'internal', 'Stock transfer received at destination location', []),
  'transfer.delayed': entry('transfer.delayed', 'supply_chain', 'high', 'internal', 'Inter-location stock transfer delayed past expected arrival', []),
  'transfer.discrepancy_detected': entry('transfer.discrepancy_detected', 'supply_chain', 'high', 'confidential', 'Missing or damaged stock detected during transfer receiving', []),
  'purchase.requested': entry('purchase.requested', 'supply_chain', 'info', 'internal', 'New procurement purchase request submitted', ['inventory.product_name']),
  'purchase.approved': entry('purchase.approved', 'supply_chain', 'low', 'internal', 'Procurement purchase request approved', []),
  'purchase.received': entry('purchase.received', 'supply_chain', 'low', 'internal', 'Supplier goods received and verified at warehouse', ['inventory.product_name']),
  'supplier.delivery_delayed': entry('supplier.delivery_delayed', 'supply_chain', 'high', 'internal', 'Supplier purchase order delivery delayed', []),
  'quality.inspection_failed': entry('quality.inspection_failed', 'supply_chain', 'critical', 'confidential', 'Rice batch failed quality control inspection', ['inventory.product_name']),
  'quality.batch_quarantined': entry('quality.batch_quarantined', 'supply_chain', 'critical', 'confidential', 'Rice batch placed in quarantine and blocked from sale', ['inventory.product_name']),
  'replenishment.recommended': entry('replenishment.recommended', 'supply_chain', 'info', 'internal', 'System generated replenishment recommendation for approval', ['inventory.product_name']),
};

export const EVENT_REGISTRY_LIST: EventRegistryEntry[] = Object.values(EVENT_REGISTRY);
