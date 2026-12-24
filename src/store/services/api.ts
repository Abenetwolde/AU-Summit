import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Hardcoded token as requested by the user

export enum ApplicationStatus {
    SUBMITTED = 'SUBMITTED',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
    IN_REVIEW = 'IN_REVIEW',
    PARTIALLY_APPROVED = 'PARTIALLY_APPROVED'
}

export interface ApplicationMember {
    id: number;
    applicationId: number;
    roleInProduction: string;
    fullName: string;
    email?: string | null;
    phone?: string | null;
    nationality: string;
    passportNumber: string;
    passportExpiry?: string | null;
    visaNumber?: string | null;
    visaExpiry?: string | null;
    photoUrl?: string | null;
    passportScanUrl?: string | null;
    visaScanUrl?: string | null;
    pressCardUrl?: string | null;
    memberData?: any;
    status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'ACTION_REQUIRED';
    rejectionReason?: string | null;
    reviewedBy?: number | null;
    reviewedAt?: string | null;
    badgeIssued: boolean;
    createdAt?: string;
    updatedAt?: string;
    reviewer?: {
        id: number;
        email: string;
        fullName?: string;
        firstName?: string;
        lastName?: string;
    };
}

export interface RegistrationStats {
    coverage: { name: string; value: number }[];
    mediaType: { name: string; value: number }[];
    totalApplications: number;
}

export interface Role {
    id: number;
    name: string;
    description?: string | null;
    organizationId?: number | null;
    organizationName?: string | null;
    organization?: Organization | null;
}

export interface Permission {
    id: number;
    key: string;
    label: string;
    description: null | string;
    grantedRoles: number[];
    category?: string;
    categoryId?: number | string | null;
}

export interface Category {
    id: number;
    name: string;
    description: string;
    displayOrder?: number;
    permissions?: Permission[];
}

export interface Equipment {
    id: number;
    applicationId: number;
    type: string;
    description: string;
    model?: string | null;
    serialNumber: string | null;
    quantity: number;
    value: string;
    currency: string;
    isDrone: boolean;
    needsSpecialCare: boolean;
    status: string;
    notes: string | null;
    rejectionReason: string | null;
    createdAt: string;
    updatedAt: string;
    // Drone specific fields occasionally used in UI
    weight?: string;
    frequency?: string;
    category?: string;
}

export interface ApplicationFormData {
    city: string;
    email: string;
    phone: string;
    country: string;
    has_drone: string;
    last_name: string;
    first_name: string;
    occupation: string;
    citizenship: string;
    arrival_date: string;
    address_line_1: string;
    address_line_2: string;
    place_of_birth: string;
    passport_number: string;
    zip_postal_code: string;
    country_of_birth: string;
    declaration_status: string;
    special_requirements: string;
    accommodation_details: string;
    state_province_region: string;
    airlines_and_flight_number: string;
    departure_country_and_city: string;
    [key: string]: any;
}

export interface ApplicationApproval {
    id: number;
    applicationId: number;
    workflowStepId: number;
    status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'IN_REVIEW' | 'NOT_APPLICABLE';
    notes: string | null;
    rejectionDetails: any | null;
    isResubmitted: boolean;
    verifiedBy: number | null;
    verifiedAt: string | null;
    workflowStep?: WorkflowStep;
    verifier?: {
        id: number;
        fullName: string;
        email: string;
        role?: {
            id: number;
            name: string;
            description?: string;
        };
        organization?: {
            id: number;
            name: string;
            description?: string;
            logo?: string;
        };
    };
}

export interface Document {
    id: number;
    applicationId: number;
    type: 'PASS' | 'VISA_LETTER' | 'CLEARANCE';
    filePath: string;
    createdAt: string;
    updatedAt: string;
}

export interface Application {
    id: number;
    userId: number;
    formId: number;
    status: ApplicationStatus | string;
    requiresDroneClearance: boolean;
    entranceBadgeIssued: boolean;
    verificationStatus: string;
    immigrationStatus: string;
    immigrationVerifiedBy: string | null;
    immigrationVerifiedAt: string | null;
    immigrationNotes: string | null;
    equipmentStatus: string;
    equipmentVerifiedBy: string | null;
    equipmentVerifiedAt: string | null;
    equipmentNotes: string | null;
    droneStatus: string;
    droneVerifiedBy: string | null;
    droneVerifiedAt: string | null;
    droneNotes: string | null;
    formData: ApplicationFormData;
    createdAt: string;
    updatedAt: string;
    user: {
        id: number;
        fullName: string;
        email: string;
        externalPlatform?: string;
    };
    form: {
        form_id: number;
        name: string;
        type: string;
        allowMultiMember?: boolean;
        categories?: any[];
        FormFields?: any[];
    };
    equipment: Equipment[];
    members?: ApplicationMember[];
    approvals?: ApplicationApproval[];
    documents?: Document[];
    applyingFromCountryId?: number | null;
    applyingFromCountry?: Country;
}

export interface Organization {
    id: number;
    name: string;
    description: string;
    logo: string | null;
    logoUrl: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface Country {
    id: number;
    code: string;
    name: string;
}

export interface Embassy {
    id: number;
    name: string;
    address?: string;
    contactPhone?: string;
    contactEmail?: string;
    overseeingCountries: Country[];
}

export interface AirlineOffice {
    id: number;
    name: string;
    address?: string;
    city?: string;
    contactPhone?: string;
    contactEmail: string;
    overseeingCountries: Country[];
}

export interface User {
    id: number;
    fullName: string;
    email: string;
    password?: string; // Only for creation/update
    status: string;
    roleId: number;
    organizationId?: number;
    createdAt: string;
    updatedAt: string;
    role?: Role;
    roleName?: string;
    permissions?: string[];
    workflowStepKey?: string;
    country?: string;
    embassyId?: number;
    embassy?: {
        id: number;
        name: string;
    };
}

export interface FormFieldTemplate {
    template_id: number;
    field_name: string;
    field_type: string;
    label: string;
    is_required: boolean;
    validation_criteria: string | null;
    field_options: string | null;
    display_order: number;
    visibility_condition: string | null;
    created_at: string;
    updated_at: string;
    category?: {
        name: string;
        description?: string;
        icon?: string;
    };
}

export interface EmailTemplate {
    id: number;
    templateName: string;
    emailSubject: string;
    description: string;
    emailContent: string;
    dynamicVariables: string[] | string; // API might return stringified JSON or array
    attachmentUrl: string | null;
    type: 'APPROVED' | 'REJECTED' | null;
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface LandingPageSettings {
    id: number;
    heroMotto: string;
    description: string;
    mainLogoUrl: string | null;
    footerLogoUrl: string | null;
    heroBrandingImageUrl: string | null;
    heroBackgroundUrl: string | null;
    heroBackgroundUrls: string[];
    deadlineDate: string | null;
    privacyPolicyContent: string;
    contactEmail: string;
    contactLink: string;
    languages: { name: string; code: string; flagEmoji: string }[];
    gallery: string[];
    heroSectionConfig: any;
    processTrackerConfig: any;
    infoSectionConfig: any;
    footerConfig: any;
    createdAt: string;
    updatedAt: string;
}

export interface LandingPageResponse {
    success: boolean;
    message: string;
    data: LandingPageSettings;
}

export interface Announcement {
    id: number;
    title: string;
    summary: string;
    source: string | null;
    url: string;
    publishedAt: string;
    isPublished: boolean;
    createdAt: string;
    updatedAt: string;
}

export type AnnouncementPayload = Pick<Announcement, 'title' | 'summary' | 'url' | 'publishedAt' | 'isPublished'> & {
    source?: string | null;
};

export interface EmailTemplatesResponse {
    success: boolean;
    message: string;
    data: {
        templates: EmailTemplate[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    };
}

// Workflow Types
export interface WorkflowStep {
    id: number;
    name: string;
    key: string; // Unique identifier like 'immigration_check'
    description: string;
    displayOrder: number;
    isActive: boolean;
    requiredRole: string | 'ICS' | 'SECURITY_OFFICER' | 'CUSTOM_OFFICER' | 'INSA_OFFICER' | 'MEDIA_LIAISON';
    formId: number | null;
    icon: string | null;
    color: string | null; // Hex color code
    dependencyType: 'ALL' | 'ANY' | 'NONE';
    dependsOn: number[]; // Array of step IDs that this step depends on
    emailStep: boolean; // Controls if this step triggers the email
    targetAudience: 'LOCAL' | 'INTERNATIONAL';
    isExitStep: boolean;
    triggersExitStatus: boolean;
    emailTemplateId?: number;
    branchCondition?: any;
    isCommenterOnly?: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateWorkflowStepPayload {
    name: string;
    key: string;
    description: string;
    displayOrder: number;
    requiredRole: string;
    formId: number | null;
    icon: string | null;
    color: string | null;
    dependencyType: 'ALL' | 'ANY' | 'NONE';
    dependsOn: number[];
    emailStep?: boolean;
    targetAudience?: 'LOCAL' | 'INTERNATIONAL';
    isExitStep?: boolean;
    triggersExitStatus?: boolean;
    emailTemplateId?: number;
    branchCondition?: any;
    isCommenterOnly?: boolean;
}

export interface UpdateWorkflowStepPayload {
    name?: string;
    key?: string;
    description?: string;
    displayOrder?: number;
    isActive?: boolean;
    requiredRole?: string;
    formId?: number | null;
    icon?: string | null;
    color?: string | null;
    dependencyType?: 'ALL' | 'ANY' | 'NONE';
    dependsOn?: number[];
    emailStep?: boolean;
    targetAudience?: 'LOCAL' | 'INTERNATIONAL';
    isExitStep?: boolean;
    triggersExitStatus?: boolean;
    emailTemplateId?: number;
    branchCondition?: any;
    isCommenterOnly?: boolean;
}

export interface BulkUpdateWorkflowStepsPayload {
    steps: Partial<WorkflowStep>[];
}

// Response Wrappers
export interface WorkflowStepsResponse {
    success: boolean;
    message: string;
    data: WorkflowStep[];
}

export interface SingleWorkflowStepResponse {
    success: boolean;
    message: string;
    data: WorkflowStep;
}

// Notifications
export interface Notification {
    id: number;
    userId: number;
    title: string;
    message: string;
    type: string;
    isRead: boolean;
    applicationId?: number;
    workflowStepId?: number;
    metadata?: any;
    createdAt: string;
    updatedAt: string;
}

export interface NotificationsResponse {
    count: number;
    rows: Notification[];
}

// Badge Templates
export interface BadgeTemplate {
    id: number;
    name: string;
    description: string;
    htmlContent: string;
    cssStyles: string;
    badgeType: string;
    logoUrl: string | null;
    width: number;
    height: number;
    dynamicVariables: string; // JSON string array
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
}

// Badge Configurations
export interface BadgeConfig {
    id: number;
    name: string;
    templateId: number;
    template?: BadgeTemplate;
    logoUrl: string | null;
    headerUrl: string | null;
    primaryColor: string;
    secondaryColor: string;
    qrSize: number;
    qrX: number;
    qrY: number;
    layoutConfig: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface GeneratedBadge {
    id: number;
    applicationId: number;
    application?: Application;
    configId: number;
    config?: BadgeConfig;
    qrUrl: string;
    status: 'pending' | 'generated' | 'failed';
    filePath?: string;
    createdAt: string;
    updatedAt: string;
}

export interface ApplicationWithBadgeStatus extends Application {
    hasBadge: boolean;
    latestBadge?: GeneratedBadge | null;
}

export interface ApplicationsWithBadgeStatusResponse {
    data: {
        applications: ApplicationWithBadgeStatus[];
        total: number;
        currentPage: number;
        totalPages: number;
    };
}

export interface CreateBadgeConfigPayload {
    name: string;
    templateId: number;
    logoUrl?: string;
    headerUrl?: string;
    primaryColor?: string;
    secondaryColor?: string;
    qrSize?: number;
    qrX?: number;
    qrY?: number;
    layoutConfig?: string;
    isActive?: boolean;
}

export interface BadgeProfile {
    id: number;
    userHash: string;
    applicationId: number;
    application?: Application;
    fullName: string;
    organization: string;
    title: string;
    photoUrl: string | null;
    expiryDate: string | null;
    metadata: string | null;
    createdAt: string;
    updatedAt: string;
}

// Invitation Templates
export interface InvitationTemplate {
    id: number;
    name: string;
    description: string | null;
    htmlContent: string;
    cssStyles: string;
    dynamicVariables: string; // JSON string array
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface LetterConfig {
    id: number;
    name: string;
    description?: string;
    templateId: number;
    template?: InvitationTemplate;
    logoUrl?: string;
    headerText?: string;
    paragraphs: string[];
    footerText?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateLetterConfigPayload {
    name: string;
    description?: string;
    templateId: number;
    logoUrl?: string;
    headerText?: string;
    paragraphs: string[];
    footerText?: string;
    isActive?: boolean;
}

export interface SentInvitationLog {
    id: number;
    userId: number;
    user?: User;
    configId: number;
    config?: LetterConfig;
    recipientEmail: string;
    status: 'pending' | 'sent' | 'failed';
    sentAt?: string;
    errorMessage?: string;
    createdAt: string;
}

export interface CreateInvitationTemplatePayload {
    name: string;
    description?: string;
    htmlContent: string;
    cssStyles: string;
    dynamicVariables: string[];
    isDefault?: boolean;
}

export interface CreateBadgeTemplatePayload {
    name: string;
    description?: string;
    htmlContent: string;
    cssStyles: string;
    badgeType: string;
    logoUrl?: string | null;
    width: number;
    height: number;
    dynamicVariables: string[];
    isDefault?: boolean;
}

export interface SingleBadgeTemplateResponse {
    success: boolean;
    message: string;
    data: BadgeTemplate;
}

export interface BadgeTemplatesResponse {
    success: boolean;
    message: string;
    data: BadgeTemplate[];
}

// Form Type for selection in workflow step
export interface Form {
    form_id: number;
    name: string;
    description?: string;
    icon?: string;
    brandingImage?: string | null;
    brandingDescription?: string | null;
    isFeatured?: boolean;
    type: string;
    status: string;
    deadline?: string | null;
    allowMultiMember?: boolean;
    created_at: string;
    updated_at: string;
}

// Responses
export interface RolesResponse {
    success: boolean;
    data: {
        roles: Role[];
    };
}

export interface MatrixResponse {
    categories: Category[];
    roles: Role[];
}

export interface BulkUpdatePayload {
    updates: {
        roleId: string;
        permissionId: string;
        granted: string;
    }[];
}

export interface LoginResponse {
    success: boolean;
    message: string;
    data: {
        user: {
            id: number;
            fullName: string;
            email: string;
            roleId: number;
            roleName: string;
            permissions: Permission[];
            workflowStepKey?: string;
        };
        token: string;
        requirePasswordChange?: boolean;
    };
}

export interface ApplicationsResponse {
    success: boolean;
    message: string;
    data: {
        applications: Application[];
        total: number;
        currentPage: number;
        totalPages: number;
    };
}

export interface OrganizationsResponse {
    success: boolean;
    message: string;
    data: {
        organizations: Organization[];
        total: number;
        currentPage: number;
        totalPages: number;
    };
}

export interface DashboardMetric {
    value: number;
    label: string;
    trend?: 'up' | 'down' | 'stable';
    progress?: number;
    percentage?: number;
}

export interface DashboardKeyMetrics {
    totalRegistered: DashboardMetric;
    fullyAccredited: DashboardMetric;
    pendingApproval: DashboardMetric;
    totalRejected: DashboardMetric;
}

export interface DashboardStatus {
    value: number;
    percentage: number;
    color: string;
}

export interface DashboardJournalistStatus {
    approved: DashboardStatus;
    rejected: DashboardStatus;
    pending: DashboardStatus;
}

export interface DashboardOrgType {
    name: string;
    count: number;
    color: string;
}

export interface DashboardCountry {
    name: string;
    count: number;
    color: string;
    code: string;
}

export interface DashboardAuthorityDecision {
    authority: string;
    icon: string;
    approved?: number;
    rejected?: number;
    visaGranted?: number;
    visaDenied?: number;
    allowedEntry?: number;
    deniedEntry?: number;
    color: string;
}

export interface DashboardJournalistEntry {
    date: string;
    day: string;
    total: number;
    foreign: number;
}

export interface DashboardFilterOptions {
    organizations: string[];
    countries: string[];
    statuses: string[];
}

export interface DashboardData {
    form: { id: string; name: string } | null;
    keyMetrics: DashboardKeyMetrics;
    journalistStatus: DashboardJournalistStatus;
    mediaOrganizationType: DashboardOrgType[];
    countries: DashboardCountry[];
    decisionsAndApprovals: DashboardAuthorityDecision[];
    journalistsEntered: DashboardJournalistEntry[];
    filterOptions: DashboardFilterOptions;
}

export interface DashboardForm {
    id: string;
    name: string;
}

export interface DashboardDataResponse {
    success: boolean;
    message: string;
    data: DashboardData;
}

export interface DashboardFormsResponse {
    success: boolean;
    message: string;
    data: DashboardForm[];
}

export interface UsersResponse {
    success: boolean;
    message: string;
    data: {
        users: User[];
        total: number;
        currentPage: number;
        totalPages: number;
    };
}

export interface DuplicateApplication {
    applicationId: number;
    firstName: string;
    lastName: string;
    country: string;
    passportNumber: string;
    status: string;
    createdAt: string;
}

export interface UserWithDuplicates {
    userId: number;
    fullName: string;
    email: string;
    applications: DuplicateApplication[];
}

export interface UserApplicationHistoryResponse {
    success: boolean;
    data: {
        users: UserWithDuplicates[];
        total: number;
        currentPage: number;
        totalPages: number;
    };
}


// API Management Types
export enum IntegrationTrigger {
    APPLICATION_CREATED = 'APPLICATION_CREATED',
    STATUS_CHANGED = 'STATUS_CHANGED',
    IMMIGRATION_VERIFIED = 'IMMIGRATION_VERIFIED',
    EQUIPMENT_VERIFIED = 'EQUIPMENT_VERIFIED',
    DRONE_VERIFIED = 'DRONE_VERIFIED',
    FINAL_APPROVAL = 'FINAL_APPROVAL'
}

export enum HttpMethod {
    GET = 'GET',
    POST = 'POST',
    PUT = 'PUT',
    PATCH = 'PATCH',
    DELETE = 'DELETE'
}

export interface ApiProvider {
    id: number;
    name: string;
    baseUrl: string;
    headers?: any;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface IntegrationConfig {
    id: number;
    providerId: number;
    triggerEvent: IntegrationTrigger;
    endpoint: string;
    method: HttpMethod;
    requestMapping?: any;
    responseMapping?: any;
    isActive: boolean;
    order: number;
    provider?: ApiProvider;
    createdAt: string;
    updatedAt: string;
}

export type ApplicationWebhookAuthType = 'BEARER' | 'API_KEY';
export type ApplicationWebhookDeliveryStatus = 'PENDING' | 'PROCESSING' | 'RETRYING' | 'DELIVERED' | 'FAILED';

export interface ApplicationWebhookConfig {
    id: number;
    formId: number;
    endpoint: string;
    authType: ApplicationWebhookAuthType;
    authHeaderName: string;
    fieldMapping: Record<string, string | {
        lead?: string | string[];
        member?: string | string[];
    }>;
    isActive: boolean;
    hasSecret: boolean;
    form?: { form_id: number; name: string };
}

export interface ApplicationWebhookDelivery {
    id: number;
    configId: number;
    applicationId: number;
    sourceId: string;
    status: ApplicationWebhookDeliveryStatus;
    attempts: number;
    nextAttemptAt?: string | null;
    deliveredAt?: string | null;
    responseStatus?: number | null;
    lastError?: string | null;
    createdAt: string;
    updatedAt: string;
    config?: {
        formId: number;
        form?: { form_id: number; name: string };
    };
}

export interface ApplicationWebhookDeliveryQuery {
    page?: number;
    limit?: number;
    search?: string;
    status?: ApplicationWebhookDeliveryStatus;
    configId?: number;
}

export interface ApplicationWebhookDeliveriesPage {
    deliveries: ApplicationWebhookDelivery[];
    deliveryPagination: {
        total: number;
        currentPage: number;
        totalPages: number;
        limit: number;
    };
}

export interface ApplicationWebhookSavePayload {
    formId: number;
    endpoint: string;
    authType: ApplicationWebhookAuthType;
    authHeaderName: string;
    secret?: string;
    fieldMapping: Record<string, string | {
        lead?: string | string[];
        member?: string | string[];
    }>;
    isActive: boolean;
}

export interface ApiProvidersResponse {
    success: boolean;
    message: string;
    data: ApiProvider[];
}

export interface IntegrationsResponse {
    success: boolean;
    message: string;
    data: IntegrationConfig[];
}

export interface SingleApiProviderResponse {
    success: boolean;
    message: string;
    data: ApiProvider;
}

export interface SingleIntegrationResponse {
    success: boolean;
    message: string;
    data: IntegrationConfig;
}

export enum EquipmentStatus {
    PENDING = 'PENDING',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED'
}

export interface UpdateEquipmentStatusPayload {
    equipmentId: number;
    status: EquipmentStatus;
    rejectionReason?: string;
    notes?: string;
}

export const FILE_BASE_URL = import.meta.env.VITE_API_URL || 'https://api.arrivalclearance.gov.et';
// export const FILE_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
// Super Admin Dashboard Types
export interface SuperAdminMetric {
    value: number;
    percentage: number;
    trend: 'up' | 'down';
    label: string;
}

export interface SuperAdminOverview {
    totalApplications: SuperAdminMetric;
    approvedApplications: SuperAdminMetric;
    pendingApplications: SuperAdminMetric;
    totalEntered?: SuperAdminMetric;
    totalExited?: SuperAdminMetric;
    personnel: {
        approved: number;
        pending: number;
    };
    applicationTypes: {
        approved: {
            crewBased: number;
            individual: number;
        };
        pending: {
            crewBased: number;
            individual: number;
        };
    };
}

export interface ActivePublishedFormInfo {
    formId: number;
    name: string;
    formKey: string;
}

export interface FormApplicantDistribution {
    formId: number;
    name: string;
    formKey: string;
    count: number;
    percentage: number;
    approved: number;
    pending: number;
    rejected: number;
    submitted: number;
}

export interface FormApplicantTimeSeriesPoint {
    date: string;
    total: number;
    [formKey: string]: number | string;
}

export interface SuperAdminCharts {
    timeSeries: { date: string; count: number }[];
    statusDistribution: { status: string; count: number }[];
    roleDistribution: { roleName: string; count: number }[];
    formTimeSeries?: FormApplicantTimeSeriesPoint[];
    formDistribution?: FormApplicantDistribution[];
    activeForms?: ActivePublishedFormInfo[];
}

export interface SuperAdminStakeholder {
    name: string;
    value: number;
}

export interface FormWorkflowStepStats {
    APPROVED: number;
    REJECTED: number;
    PENDING: number;
    TOTAL?: number;
    role?: string;
    key?: string;
    color?: string;
    organizationName?: string | null;
    organizationId?: number | null;
    organizationLogo?: string | null;
}

export interface FormWorkflowStatus {
    formId: number;
    formName: string;
    formDescription?: string;
    totalApplications: number;
    steps: Record<string, FormWorkflowStepStats>;
}

export interface SuperAdminStakeholderStatus {
    forms?: FormWorkflowStatus[];
    [stakeholderName: string]: any;
}

export interface OfficerKPI {
    id: number;
    name: string;
    email: string;
    role: string;
    organization: string;
    totalProcessed: number;
    approved: number;
    rejected: number;
    avgDecisionTimeMinutes: number;
    successRate: number;
}

export interface OrganizationKPI {
    id: number;
    name: string;
    totalProcessed: number;
    approved: number;
    rejected: number;
    avgDecisionTimeMinutes: number;
    successRate: number;
}

export interface OfficerPerformanceResponse {
    officers: OfficerKPI[];
    organizations: OrganizationKPI[];
    throughputTrend: { date: string; count: number }[];
    timeframe: string;
    totalProcessedGlobal: number;
}

export interface SuperAdminPerformance {
    stakeholder: string;
    workflowType: 'ENTRY' | 'EXIT';
    sampleCount: number;
    averageProcessingTimeMinutes: number | null;
}

export interface SuperAdminOverviewResponse {
    success: boolean;
    message: string;
    data: SuperAdminOverview;
}

export interface SuperAdminChartsResponse {
    success: boolean;
    message: string;
    data: SuperAdminCharts;
}

export interface SuperAdminStakeholdersResponse {
    success: boolean;
    message: string;
    data: SuperAdminStakeholder[];
}

export interface EntryExitStats {
    entry: {
        approved: number;
        pending: number;
        rejected: number;
        total: number;
        percentage: number;
        trend: 'up' | 'down';
    };
    exit: {
        approved: number;
        pending: number;
        rejected: number;
        total: number;
        percentage: number;
        trend: 'up' | 'down';
    };
}

export interface EntryExitStatsResponse {
    success: boolean;
    message: string;
    data: EntryExitStats;
}

export interface SuperAdminStakeholderStatusResponse {
    success: boolean;
    message: string;
    data: SuperAdminStakeholderStatus;
}

export interface SuperAdminPerformanceResponse {
    success: boolean;
    message: string;
    data: SuperAdminPerformance[];
}

// Admin Dashboard Types (Limited Admin)
export interface AdminKPI {
    value: number;
    percentage: number;
    trend: 'up' | 'down' | 'neutral';
    label: string;
}

export interface AdminAnalyticsData {
    kpis: {
        totalApplicationsReceived: AdminKPI;
        approvedByYou: AdminKPI;
        pendingDecision: AdminKPI;
        rejectedByYou: AdminKPI;
    };
    chartData: {
        timeSeries: { date: string; count: number }[];
        statusDistribution: { status: string; count: number }[];
        orgDistribution: { name: string; value: number }[];
    };
    performance: {
        averageProcessingTimeMinutes: number;
        label: string;
    };
    recentActivity: {
        id: number;
        applicationId: number;
        applicant: string;
        status: string;
        actionAt: string;
        notes: string | null;
    }[];
    mofaData?: {
        embassyStats: {
            name: string;
            approved: number;
            rejected: number;
            pending: number;
            total: number;
        }[];
        roleDistribution: {
            name: string;
            total: number;
            pending: number;
            approved: number;
            rejected: number;
        }[];
    };
    formBreakdown?: {
        formId: number;
        formName: string;
        total: number;
        approved: number;
        pending: number;
        rejected: number;
    }[];
}

export interface AdminAnalyticsResponse {
    success: boolean;
    message: string;
    data: AdminAnalyticsData;
}

// export const FILE_BASE_URL = 'http://localhost:5000';
// export const FILE_BASE_URL = 'https://cw761gt5-3000.uks1.devtunnels.ms';
export const getFileUrl = (path?: any): string => {
    if (!path) return '';

    let target = path;
    // Extract first item if array
    if (Array.isArray(target)) {
        target = target[0];
    }
    // Extract path/url if object
    if (target && typeof target === 'object') {
        target = target.url || target.path || target.fileUrl || '';
    }
    if (typeof target !== 'string') return '';

    let trimmedPath = target.trim();
    if (!trimmedPath) return '';

    // Handle JSON-stringified array or object
    if (trimmedPath.startsWith('[') || trimmedPath.startsWith('{')) {
        try {
            const parsed = JSON.parse(trimmedPath);
            if (Array.isArray(parsed)) target = parsed[0];
            else if (typeof parsed === 'object') target = parsed.url || parsed.path || '';
            if (typeof target === 'string') trimmedPath = target.trim();
        } catch {
            // ignore
        }
    }
    if (!trimmedPath) return '';

    // 🔁 Replace production or localhost base URL if present
    if (/^https?:\/\/(?:api\.)?arrivalclearance\.gov\.et/i.test(trimmedPath)) {
        const replaced = trimmedPath.replace(
            /^https?:\/\/(?:api\.)?arrivalclearance\.gov\.et/i,
            FILE_BASE_URL
        );
        return replaced;
    }

    // ✅ Keep other absolute URLs as-is
    if (/^https?:\/\//i.test(trimmedPath)) {
        return trimmedPath;
    }

    // ✅ Handle relative paths (normalize backslashes to forward slashes for URLs)
    const normalizedPath = trimmedPath.replace(/\\/g, '/');
    const separator = normalizedPath.startsWith('/') ? '' : '/';
    const finalUrl = `${FILE_BASE_URL}${separator}${normalizedPath}`;

    return finalUrl;
};

export const getApplicantPhotoUrl = (app: any): string => {
    if (!app) return '';
    const formData = app.formData || {};
    const candidate =
        formData.profile_photo ||
        formData.passport_photo ||
        formData.photo ||
        formData.photoUrl ||
        formData.profilePhoto ||
        formData.passportPhoto ||
        app.photoUrl ||
        app.profilePhoto ||
        app.user?.profilePhoto;

    return getFileUrl(candidate);
};



// Accreditation Types
export interface AccreditationStatus {
    id: number;
    applicationId: number;
    emailStatus: 'pending' | 'sent' | 'failed';
    badgeStatus: 'pending' | 'generated' | 'failed';
    invitationStatus: 'pending' | 'generated' | 'failed' | 'not_required';
    qrCodeStatus: 'pending' | 'generated' | 'failed';
    missingAttachments: string[];
    lastAttemptAt: string | null;
    errorLog: string | null;
    application?: Application;
}

export interface AccreditationStatusesResponse {
    data: AccreditationStatus[];
    total: number;
    currentPage: number;
    totalPages: number;
}


const baseQuery = fetchBaseQuery({
    baseUrl: `${FILE_BASE_URL}/api/v1`,
    credentials: 'include',
    prepareHeaders: (headers) => {
        return headers;
    },
});

const baseQueryWithReauth = async (args: any, api: any, extraOptions: any) => {
    let result = await baseQuery(args, api, extraOptions);
    if (result.error && result.error.status === 401) {
        localStorage.removeItem('managment_user');
        localStorage.removeItem('managment_token');
        // Let the auth context handle redirect or stay here
        // window.location.href = '/login'; 
    }
    return result;
};

export const api = createApi({
    reducerPath: 'api',
    baseQuery: baseQueryWithReauth,
    tagTypes: ['Role', 'Permission', 'Application', 'Form', 'User', 'Category', 'WorkflowStep', 'Invitation', 'Badge', 'EquipCatalog', 'Integration', 'APIProvider', 'Embassy', 'Country', 'Organization', 'EmailTemplate', 'LandingPage', 'Workflow', 'Notification', 'AirlineOffice', 'AccreditationStatus', 'Entries', 'SuperAdmin', 'ApplicationMember', 'ApplicationWebhook', 'Announcement'],
    endpoints: (builder) => ({
        getRegistrationStats: builder.query<RegistrationStats, void>({
            query: () => '/analytics/stats',
            transformResponse: (response: { success: boolean, data: RegistrationStats }) => response.data,
        }),
        login: builder.mutation<LoginResponse, any>({
            query: (credentials: any) => ({
                url: '/auth/login',
                method: 'POST',
                body: credentials,
            }),
        }),
        getAccreditationStatuses: builder.query<AccreditationStatusesResponse, { page?: number; limit?: number; search?: string; formId?: number }>({
            query: ({ page = 1, limit = 10, search = '', formId }) => {
                const params = new URLSearchParams({
                    page: String(page),
                    limit: String(limit),
                    ...(search && { search }),
                    ...(formId && { formId: String(formId) })
                });
                return `/accreditation/statuses?${params}`;
            },
            providesTags: ['AccreditationStatus']
        }),
        resendAccreditation: builder.mutation<{ message: string }, number>({
            query: (applicationId) => ({
                url: `/accreditation/resend/${applicationId}`,
                method: 'POST',
            }),
            invalidatesTags: ['AccreditationStatus']
        }),
        syncAccreditation: builder.mutation<{ message: string; count: number }, void>({
            query: () => ({
                url: '/accreditation/sync',
                method: 'POST',
            }),
            invalidatesTags: ['AccreditationStatus']
        }),
        logout: builder.mutation<{ success: boolean }, void>({
            query: () => ({
                url: '/auth/logout',
                method: 'POST',
            }),
        }),
        getMe: builder.query<any, void>({
            query: () => '/auth/me',
            transformResponse: (response: any) => response.data || response,
        }),
        changePassword: builder.mutation<any, any>({
            query: (data) => ({
                url: '/auth/change-password',
                method: 'POST',
                body: data,
            }),
        }),


        // Notifications
        getNotifications: builder.query<NotificationsResponse, { page?: number; limit?: number }>({
            query: ({ page = 1, limit = 20 }) => `/notifications?page=${page}&limit=${limit}`,
            providesTags: ['Notification'],
        }),
        getUnreadNotificationCount: builder.query<{ unreadCount: number }, void>({
            query: () => '/notifications/unread-count',
            providesTags: ['Notification'],
        }),
        markNotificationAsRead: builder.mutation<Notification, number>({
            query: (id) => ({
                url: `/notifications/${id}/read`,
                method: 'PATCH',
            }),
            invalidatesTags: ['Notification'],
        }),
        markAllNotificationsAsRead: builder.mutation<{ message: string }, void>({
            query: () => ({
                url: '/notifications/read-all',
                method: 'PATCH',
            }),
            invalidatesTags: ['Notification'],
        }),
        getPermissionsMatrix: builder.query<MatrixResponse, void>({
            query: () => '/permissions/matrix',
            providesTags: ['Permission', 'Category'],
        }),
        getCategories: builder.query<Category[], void>({
            query: () => '/permissions/categories',
            transformResponse: (response: any) => {
                if (Array.isArray(response)) return response;
                if (response?.data?.categories) return response.data.categories;
                if (Array.isArray(response?.data)) return response.data;
                return [];
            },
            providesTags: ['Category'],
        }),
        createPermission: builder.mutation<Permission, Partial<Permission>>({
            query: (body) => ({
                url: '/permissions/resources',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Permission'],
        }),
        deletePermission: builder.mutation<void, number>({
            query: (id) => ({
                url: `/permissions/permissions/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Permission'],
        }),
        createCategory: builder.mutation<Category, Partial<Category>>({
            query: (body) => ({
                url: '/permissions/categories',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Category'],
        }),
        updateCategory: builder.mutation<Category, { id: number; data: Partial<Category> }>({
            query: ({ id, data }) => ({
                url: `/permissions/categories/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Category'],
        }),
        deleteCategory: builder.mutation<void, number>({
            query: (id) => ({
                url: `/permissions/categories/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Category'],
        }),
        togglePermission: builder.mutation<void, { roleId: number, permissionId: number, granted: boolean }>({
            query: ({ roleId, permissionId, granted }) => ({
                url: `/permissions/roles/${roleId}/permissions/${permissionId}/toggle`,
                method: 'PUT',
                body: { granted: String(granted) }
            }),
            invalidatesTags: ['Permission'],
            async onQueryStarted({ roleId, permissionId, granted }, { dispatch, queryFulfilled }) {
                // Optimistic logic...
                const patchResult = dispatch(
                    api.util.updateQueryData('getPermissionsMatrix', undefined, (draft) => {
                        draft.categories.forEach(cat => {
                            cat.permissions?.forEach(perm => {
                                if (perm.id === permissionId) {
                                    if (granted) {
                                        if (!perm.grantedRoles.includes(roleId)) {
                                            perm.grantedRoles.push(roleId);
                                        }
                                    } else {
                                        perm.grantedRoles = perm.grantedRoles.filter(id => id !== roleId);
                                    }
                                }
                            });
                        });
                    })
                );
                try {
                    await queryFulfilled;
                } catch {
                    patchResult.undo();
                }
            },
        }),
        bulkUpdatePermissions: builder.mutation<void, BulkUpdatePayload>({
            query: (body) => ({
                url: '/permissions/roles/bulk-permissions',
                method: 'PUT',
                body,
            }),
            invalidatesTags: ['Permission'],
        }),
        // Applications
        getApplicationsByForm: builder.query<ApplicationsResponse, { formId: number, page?: number, limit?: number }>({
            query: ({ formId, page = 1, limit = 10 }) => `/applications/form/${formId}?page=${page}&limit=${limit}`,
            providesTags: ['Application'],
        }),

        // API Management Endpoints
        getApiProviders: builder.query<ApiProvider[], void>({
            query: () => '/api-management/providers',
            transformResponse: (response: ApiProvidersResponse) => response.data,
            providesTags: ['ApiProvider' as any],
        }),
        createApiProvider: builder.mutation<ApiProvider, Partial<ApiProvider>>({
            query: (body) => ({
                url: '/api-management/providers',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['ApiProvider' as any],
        }),
        updateApiProvider: builder.mutation<ApiProvider, { id: number, data: Partial<ApiProvider> }>({
            query: ({ id, data }) => ({
                url: `/api-management/providers/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['ApiProvider' as any],
        }),
        deleteApiProvider: builder.mutation<void, number>({
            query: (id) => ({
                url: `/api-management/providers/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['ApiProvider' as any, 'Integration' as any],
        }),

        getIntegrations: builder.query<IntegrationConfig[], void>({
            query: () => '/api-management/integrations',
            transformResponse: (response: IntegrationsResponse) => response.data,
            providesTags: ['Integration' as any],
        }),
        createIntegration: builder.mutation<IntegrationConfig, Partial<IntegrationConfig>>({
            query: (body) => ({
                url: '/api-management/integrations',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Integration' as any],
        }),
        updateIntegration: builder.mutation<IntegrationConfig, { id: number, data: Partial<IntegrationConfig> }>({
            query: ({ id, data }) => ({
                url: `/api-management/integrations/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Integration' as any],
        }),
        deleteIntegration: builder.mutation<void, number>({
            query: (id) => ({
                url: `/api-management/integrations/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Integration' as any],
        }),
        getApplicationWebhooks: builder.query<{ configs: ApplicationWebhookConfig[] } & ApplicationWebhookDeliveriesPage, ApplicationWebhookDeliveryQuery>({
            query: (params) => ({
                url: '/api-management/application-webhooks',
                params,
            }),
            providesTags: ['ApplicationWebhook'],
        }),
        createApplicationWebhook: builder.mutation<{ config: ApplicationWebhookConfig }, ApplicationWebhookSavePayload>({
            query: (body) => ({
                url: '/api-management/application-webhooks',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['ApplicationWebhook'],
        }),
        updateApplicationWebhook: builder.mutation<{ config: ApplicationWebhookConfig }, { id: number; data: ApplicationWebhookSavePayload }>({
            query: ({ id, data }) => ({
                url: `/api-management/application-webhooks/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['ApplicationWebhook'],
        }),
        retryApplicationWebhookDelivery: builder.mutation<{ message: string }, { configId: number; deliveryId: number }>({
            query: ({ configId, deliveryId }) => ({
                url: `/api-management/application-webhooks/${configId}/deliveries/${deliveryId}/retry`,
                method: 'POST',
            }),
            invalidatesTags: ['ApplicationWebhook'],
        }),
        getApplications: builder.query<ApplicationsResponse['data'], { page?: number; limit?: number; search?: string; is_manual?: boolean; formId?: number } | void>({
            query: (params) => {
                const page = params && 'page' in params ? params.page : 1;
                const limit = params && 'limit' in params ? params.limit : 10;
                const search = params && 'search' in params ? params.search : '';
                const is_manual = params && 'is_manual' in params ? params.is_manual : undefined;
                const formId = params && 'formId' in params ? params.formId : undefined;

                const queryParams = new URLSearchParams({
                    page: String(page),
                    limit: String(limit),
                    ...(search && { search }),
                    ...(is_manual !== undefined && { is_manual: String(is_manual) }),
                    ...(formId && { formId: String(formId) })
                });
                return `/applications?${queryParams}`;
            },
            transformResponse: (response: ApplicationsResponse) => response.data,
            providesTags: ['Application'],
        }),
        getUserApplicationHistory: builder.query<UserApplicationHistoryResponse['data'], { page?: number; limit?: number; search?: string } | void>({
            query: (params) => {
                const queryParams = new URLSearchParams();
                if (params?.page) queryParams.append('page', params.page.toString());
                if (params?.limit) queryParams.append('limit', params.limit.toString());
                if (params?.search) queryParams.append('search', params.search);
                return `/applications/duplicates?${queryParams.toString()}`;
            },
            transformResponse: (response: UserApplicationHistoryResponse) => response.data,
            providesTags: ['Application'],
        }),
        getApplicationById: builder.query<Application, number>({
            query: (id) => `/applications/${id}`,
            transformResponse: (response: any) => response.data || response,
            providesTags: (_result, _error, id) => [{ type: 'Application', id }],
        }),

        // --- Embassy Management ---
        getEmbassies: builder.query<Embassy[], void>({
            query: () => '/embassies',
            transformResponse: (response: any) => response.data || response,
            providesTags: ['Embassy'],
        }),
        getCountries: builder.query<Country[], void>({
            query: () => '/embassies/countries',
            transformResponse: (response: any) => response.data || response,
            providesTags: ['Country'],
        }),
        createEmbassy: builder.mutation<Embassy, Partial<Embassy> & { countryIds?: number[] }>({
            query: (body) => ({
                url: '/embassies',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Embassy'],
        }),
        updateEmbassy: builder.mutation<Embassy, { id: number; data: Partial<Embassy> & { countryIds?: number[] } }>({
            query: ({ id, data }) => ({
                url: `/embassies/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Embassy'],
        }),
        deleteEmbassy: builder.mutation<void, number>({
            query: (id) => ({
                url: `/embassies/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Embassy'],
        }),
        // --- Airline Office Management ---
        getAirlineOffices: builder.query<AirlineOffice[], void>({
            query: () => '/airline-offices',
            transformResponse: (response: any) => response.data || response,
            providesTags: ['AirlineOffice'],
        }),
        createAirlineOffice: builder.mutation<AirlineOffice, Partial<AirlineOffice> & { countryIds?: number[] }>({
            query: (body) => ({
                url: '/airline-offices',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['AirlineOffice'],
        }),
        updateAirlineOffice: builder.mutation<AirlineOffice, { id: number; data: Partial<AirlineOffice> & { countryIds?: number[] } }>({
            query: ({ id, data }) => ({
                url: `/airline-offices/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['AirlineOffice'],
        }),
        deleteAirlineOffice: builder.mutation<void, number>({
            query: (id) => ({
                url: `/airline-offices/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['AirlineOffice'],
        }),
        updateApplicationStatus: builder.mutation<void, { applicationId: number, status: string }>({
            query: (body) => ({
                url: '/verification/status',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Application'],
        }),
        approveWorkflowStep: builder.mutation<void, { applicationId: number, stepKey: string, stepId?: number, status: 'APPROVED' | 'REJECTED', notes?: string, rejectionDetails?: any, noteAttachments?: any[] }>({
            query: ({ applicationId, stepKey, stepId, ...body }) => ({
                url: `/applications/${applicationId}/approve/${stepKey}`,
                method: 'PUT',
                body: { ...body, stepId }, // Explicitly include stepId in the body
            }),
            invalidatesTags: ['Application'],
        }),
        activateExitWorkflow: builder.mutation<void, number>({
            query: (id) => ({
                url: `/applications/${id}/activate-exit-workflow`,
                method: 'POST',
            }),
            invalidatesTags: (_result, _error, id) => [{ type: 'Application', id }],
        }),
        // Two-Phase Workflow Endpoints
        getEntryWorkflowApplications: builder.query<ApplicationsResponse['data'], { page?: number; limit?: number; search?: string; status?: string; nationality?: string; startDate?: string; endDate?: string; hasDrone?: boolean; declarationStatus?: boolean; formId?: number; applicationPurpose?: string }>({
            query: (params = {}) => {
                const { page = 1, limit = 10, search = '', status = '', nationality = '', startDate = '', endDate = '', hasDrone, declarationStatus, formId, applicationPurpose } = params;
                const queryParams = new URLSearchParams({
                    page: String(page),
                    limit: String(limit),
                    ...(search && { search }),
                    ...(status && { status }),
                    ...(nationality && { nationality }),
                    ...(startDate && { startDate }),
                    ...(endDate && { endDate }),
                    ...(hasDrone !== undefined && { hasDrone: String(hasDrone) }),
                    ...(declarationStatus !== undefined && { declarationStatus: String(declarationStatus) }),
                    ...(formId && { formId: String(formId) }),
                    ...(applicationPurpose && { applicationPurpose })
                });
                return `/applications/entry-workflow?${queryParams}`;
            },
            transformResponse: (response: ApplicationsResponse) => response.data,
            providesTags: ['Application'],
        }),
        getExitWorkflowApplications: builder.query<ApplicationsResponse['data'], { page?: number; limit?: number; search?: string; status?: string; nationality?: string; startDate?: string; endDate?: string; hasDrone?: boolean; declarationStatus?: boolean; formId?: number }>({
            query: (params = {}) => {
                const { page = 1, limit = 10, search = '', status = '', nationality = '', startDate = '', endDate = '', hasDrone, declarationStatus, formId } = params;
                const queryParams = new URLSearchParams({
                    page: String(page),
                    limit: String(limit),
                    ...(search && { search }),
                    ...(status && { status }),
                    ...(nationality && { nationality }),
                    ...(startDate && { startDate }),
                    ...(endDate && { endDate }),
                    ...(hasDrone !== undefined && { hasDrone: String(hasDrone) }),
                    ...(declarationStatus !== undefined && { declarationStatus: String(declarationStatus) }),
                    ...(formId && { formId: String(formId) })
                });
                return `/applications/exit-workflow?${queryParams}`;
            },
            transformResponse: (response: ApplicationsResponse) => response.data,
            providesTags: ['Application'],
        }),
        initializeExitWorkflow: builder.mutation<void, number>({
            query: (id) => ({
                url: `/applications/${id}/initialize-exit`,
                method: 'POST',
            }),
            invalidatesTags: (_result, _error, id) => [{ type: 'Application', id }, 'Application'],
        }),
        getApplicationPhaseStatus: builder.query<any, number>({
            query: (id) => `/applications/${id}/phase-status`,
            transformResponse: (response: any) => response.data || response,
            providesTags: (_result, _error, id) => [{ type: 'Application', id }],
        }),
        getApprovedApplications: builder.query<ApplicationsResponse['data'], { page?: number; limit?: number; search?: string; country?: string; date?: string; formId?: number; applicationPurpose?: string } | void>({
            query: (params) => {
                const page = params && 'page' in params ? params.page : 1;
                const limit = params && 'limit' in params ? params.limit : 10;
                const search = params && 'search' in params ? params.search : '';
                const country = params && 'country' in params ? params.country : '';
                const date = params && 'date' in params ? params.date : '';
                const formId = params && 'formId' in params ? params.formId : undefined;
                const applicationPurpose = params && 'applicationPurpose' in params ? params.applicationPurpose : undefined;

                const queryParams = new URLSearchParams({
                    page: String(page),
                    limit: String(limit),
                    ...(search && { search }),
                    ...(country && { country }),
                    ...(date && { date }),
                    ...(formId && { formId: String(formId) }),
                    ...(applicationPurpose && { applicationPurpose })
                });
                return `/applications/approved?${queryParams}`;
            },
            transformResponse: (response: ApplicationsResponse) => response.data,
            providesTags: ['Application'],
        }),
        getWorkflowApplications: builder.query<ApplicationsResponse['data'], { page?: number; limit?: number; search?: string; nationality?: string } | void>({
            query: (params) => {
                const page = params && 'page' in params ? params.page : 1;
                const limit = params && 'limit' in params ? params.limit : 10;
                const search = params && 'search' in params ? params.search : '';
                const nationality = params && 'nationality' in params ? params.nationality : '';
                return `/dynamic/applications?page=${page}&limit=${limit}&search=${search}&nationality=${nationality}`;
            },
            transformResponse: (response: ApplicationsResponse) => response.data,
            providesTags: ['Application'],
        }),
        getFilteredApplications: builder.query<ApplicationsResponse['data'], { page?: number; limit?: number; search?: string; country: string; formId?: number }>({
            query: ({ page = 1, limit = 10, search = '', country, formId }) => {
                const queryParams = new URLSearchParams({
                    page: String(page),
                    limit: String(limit),
                    ...(search && { search }),
                    ...(country && { country }),
                    ...(formId && { formId: String(formId) })
                });
                return `/applications/filter/country?${queryParams}`;
            },
            transformResponse: (response: ApplicationsResponse) => response.data,
            providesTags: ['Application'],
        }),
        createManualApplication: builder.mutation<Application, any>({
            query: (body) => ({
                url: '/applications/manual-entry',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Application', 'User'],
        }),
        getManualApplications: builder.query<ApplicationsResponse['data'], { page?: number; limit?: number; search?: string }>({
            query: ({ page = 1, limit = 10, search = '' }) => `/applications?page=${page}&limit=${limit}&search=${search}&is_manual=true`,
            transformResponse: (response: ApplicationsResponse) => response.data,
            providesTags: ['Application'],
        }),
        updateApplication: builder.mutation<Application, { id: number; data: any }>({
            query: ({ id, data }) => ({
                url: `/applications/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: (_result, _error, { id }) => [{ type: 'Application', id }, 'Application'],
        }),
        updateManualApplication: builder.mutation<Application, { id: number; data: any }>({
            query: ({ id, data }) => ({
                url: `/applications/${id}/manual-update`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: (_result, _error, { id }) => [{ type: 'Application', id }, 'Application'],
        }),
        // Organizations
        getOrganizations: builder.query<Organization[], void>({
            query: () => '/organizations',
            transformResponse: (response: OrganizationsResponse) => response.data.organizations,
            providesTags: ['Organization'],
        }),
        createOrganization: builder.mutation<Organization, FormData>({
            query: (formData) => ({
                url: '/organizations',
                method: 'POST',
                body: formData,
            }),
            invalidatesTags: ['Organization'],
        }),
        updateOrganization: builder.mutation<Organization, { id: number; data: FormData | Partial<Organization> }>({
            query: ({ id, data }) => ({
                url: `/organizations/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Organization'],
        }),
        // Users
        getUsers: builder.query<{ users: User[]; total: number; currentPage: number; totalPages: number }, { page?: number; limit?: number; search?: string; roleId?: number; status?: 'ACTIVE' | 'INACTIVE' } | void>({
            query: (params) => ({
                url: '/users',
                params: params || {},
            }),
            transformResponse: (response: UsersResponse) => response.data,
            providesTags: ['User'],
        }),
        createUser: builder.mutation<User, Partial<User>>({
            query: (body) => ({
                url: '/users',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['User'],
        }),
        updateUser: builder.mutation<User, { id: number, data: Partial<User> }>({
            query: ({ id, data }) => ({
                url: `/users/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['User'],
        }),
        // Form Templates
        getFormFieldTemplates: builder.query<FormFieldTemplate[], void>({
            query: () => '/form-field-templates',
            transformResponse: (response: { templates: FormFieldTemplate[] }) => response.templates,
        }),
        createForm: builder.mutation<any, any>({
            query: (body) => ({
                url: '/forms',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Form'],
        }),
        getFormById: builder.query<any, string>({
            query: (id) => `/forms/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Form', id }, 'Form'],
        }),
        updateForm: builder.mutation<any, { id: number; data: any }>({
            query: ({ id, data }) => ({
                url: `/forms/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Form'],
        }),
        deleteForm: builder.mutation<void, number>({
            query: (id) => ({
                url: `/forms/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Form'],
        }),
        // Email Templates
        getEmailTemplates: builder.query<EmailTemplatesResponse['data'], { page?: number; limit?: number } | void>({
            query: (params) => {
                const page = params && 'page' in params ? params.page : 1;
                const limit = params && 'limit' in params ? params.limit : 10;
                return `/email-templates?page=${page}&limit=${limit}`;
            },
            transformResponse: (response: EmailTemplatesResponse) => response.data,
            providesTags: ['EmailTemplate'],
        }),
        getEmailTemplateById: builder.query<EmailTemplate, string>({
            query: (id) => `/email-templates/${id}`,
            transformResponse: (response: any) => response.data,
            providesTags: (result, error, id) => [{ type: 'EmailTemplate', id }],
        }),
        createEmailTemplate: builder.mutation<EmailTemplate, FormData>({
            query: (body) => ({
                url: '/email-templates',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['EmailTemplate'],
        }),
        updateEmailTemplate: builder.mutation<EmailTemplate, { id: number; data: FormData }>({
            query: ({ id, data }) => ({
                url: `/email-templates/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['EmailTemplate'],
        }),
        setDefaultEmailTemplate: builder.mutation<EmailTemplate, number>({
            query: (id) => ({
                url: `/email-templates/${id}/default`,
                method: 'PATCH',
            }),
            invalidatesTags: ['EmailTemplate'],
        }),
        deleteEmailTemplate: builder.mutation<void, number>({
            query: (id) => ({
                url: `/email-templates/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['EmailTemplate'],
        }),
        // Landing Page
        getLandingPageSettings: builder.query<LandingPageSettings, void>({
            query: () => '/landing-page/settings',
            transformResponse: (response: LandingPageResponse) => response.data,
            providesTags: ['LandingPage'],
        }),
        createLandingPageSettings: builder.mutation<LandingPageSettings, FormData>({
            query: (body) => ({
                url: '/landing-page/settings',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['LandingPage'],
        }),
        deleteLandingPageSettings: builder.mutation<void, void>({
            query: () => ({
                url: '/landing-page/settings',
                method: 'DELETE',
            }),
            invalidatesTags: ['LandingPage'],
        }),
        getAnnouncementsForManagement: builder.query<Announcement[], void>({
            query: () => '/announcements/manage',
            transformResponse: (response: { data: Announcement[] }) => response.data,
            providesTags: ['Announcement'],
        }),
        createAnnouncement: builder.mutation<Announcement, AnnouncementPayload>({
            query: (body) => ({
                url: '/announcements',
                method: 'POST',
                body,
            }),
            transformResponse: (response: { data: Announcement }) => response.data,
            invalidatesTags: ['Announcement'],
        }),
        updateAnnouncement: builder.mutation<Announcement, { id: number; data: AnnouncementPayload }>({
            query: ({ id, data }) => ({
                url: `/announcements/${id}`,
                method: 'PUT',
                body: data,
            }),
            transformResponse: (response: { data: Announcement }) => response.data,
            invalidatesTags: ['Announcement'],
        }),
        deleteAnnouncement: builder.mutation<void, number>({
            query: (id) => ({
                url: `/announcements/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Announcement'],
        }),

        // Workflow Steps
        getWorkflowSteps: builder.query<WorkflowStep[], void>({
            query: () => '/workflow-steps',
            transformResponse: (response: WorkflowStepsResponse) => response.data,
            providesTags: ['Workflow'],
        }),
        createWorkflowStep: builder.mutation<WorkflowStep, CreateWorkflowStepPayload>({
            query: (body) => ({
                url: '/workflow-steps',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Workflow'],
        }),
        updateWorkflowStep: builder.mutation<WorkflowStep, { id: number; data: UpdateWorkflowStepPayload }>({
            query: ({ id, data }) => ({
                url: `/workflow-steps/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Workflow'],
        }),
        deleteWorkflowStep: builder.mutation<void, number>({
            query: (id) => ({
                url: `/workflow-steps/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Workflow'],
        }),
        bulkUpdateWorkflowSteps: builder.mutation<void, BulkUpdateWorkflowStepsPayload>({
            query: (body) => ({
                url: '/workflow-steps/bulk',
                method: 'PUT',
                body,
            }),
            invalidatesTags: ['Workflow'],
        }),
        // Forms (for selection in workflow)
        getForms: builder.query<Form[], void>({
            query: () => '/forms',
            transformResponse: (response: { forms: Form[] }) => response.forms,
            providesTags: ['Form'],
        }),
        // Badge Templates
        getBadgeTemplates: builder.query<BadgeTemplate[], void>({
            query: () => '/badges/templates',
            transformResponse: (response: BadgeTemplatesResponse) => response.data,
            providesTags: ['Badge'],
        }),
        createBadgeTemplate: builder.mutation<BadgeTemplate, CreateBadgeTemplatePayload>({
            query: (body) => ({
                url: '/badges/templates',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Badge'],
        }),
        updateBadgeTemplate: builder.mutation<BadgeTemplate, { id: number; data: Partial<CreateBadgeTemplatePayload> }>({
            query: ({ id, data }) => ({
                url: `/badges/templates/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Badge'],
        }),
        deleteBadgeTemplate: builder.mutation<void, number>({
            query: (id) => ({
                url: `/badges/templates/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Badge'],
        }),

        getEquipmentByApplication: builder.query<{
            total: number;
            pages: number;
            currentPage: number;
            limit: number;
            equipment: Equipment[]
        }, { applicationId: number; page?: number; limit?: number; status?: string }>({
            query: ({ applicationId, page = 1, limit = 10, status }) => {
                const params = new URLSearchParams({
                    page: String(page),
                    limit: String(limit),
                    ...(status && { status })
                });
                return `/equipment/applications/${applicationId}/equipment?${params}`;
            },
            transformResponse: (response: any) => response.data || response,
            providesTags: (result, error, { applicationId }) => [
                { type: 'Application', id: applicationId },
                'Application'
            ]
        }),
        addEquipment: builder.mutation<Equipment, { applicationId: number; data: any }>({
            query: ({ applicationId, data }) => ({
                url: `/equipment/applications/${applicationId}/equipment`,
                method: 'POST',
                body: data,
            }),
            invalidatesTags: (result, error, { applicationId }) => [{ type: 'Application', id: applicationId }, 'Application']
        }),
        updateEquipment: builder.mutation<Equipment, { id: number; data: any }>({
            query: ({ id, data }) => ({
                url: `/equipment/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: (result) => result ? [{ type: 'Application', id: result.applicationId }, 'Application'] : ['Application']
        }),
        deleteEquipment: builder.mutation<void, number>({
            query: (id) => ({
                url: `/equipment/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Application']
        }),

        // Add this endpoint to the endpoints builder (you can place it near other equipment/verification endpoints)
        updateEquipmentStatus: builder.mutation<Equipment, UpdateEquipmentStatusPayload>({
            query: ({ equipmentId, status, rejectionReason, notes }) => ({
                url: `/equipment/${equipmentId}/status`,
                method: 'PATCH',
                body: {
                    status,
                    ...(rejectionReason && { rejectionReason }),
                    ...(notes && { notes }),
                },
            }),
            invalidatesTags: (result) => result ? [
                { type: 'Application', id: 'LIST' },
                { type: 'Application', id: result.applicationId },
                'Application'
            ] : ['Application'],
        }),

        // Dashboard Endpoints
        getDashboardForms: builder.query<DashboardForm[], void>({
            query: () => '/dashboard/forms',
            transformResponse: (response: DashboardFormsResponse) => response.data,
        }),
        getDashboardData: builder.query<DashboardData, { formName?: string }>({
            query: ({ formName }) => {
                const params = new URLSearchParams();
                if (formName && formName !== 'all') {
                    params.append('formName', formName);
                }
                return `/dashboard/data?${params.toString()}`;
            },
            transformResponse: (response: DashboardDataResponse) => response.data,
        }),
        exportProfilePictures: builder.query<Blob, { formId?: number; country?: string; date?: string; search?: string; applicationPurpose?: string } | void>({
            query: (params) => {
                const queryParams = new URLSearchParams();
                if (params && 'formId' in params && params.formId) queryParams.set('formId', String(params.formId));
                if (params && 'country' in params && params.country) queryParams.set('country', params.country);
                if (params && 'date' in params && params.date) queryParams.set('date', params.date);
                if (params && 'search' in params && params.search) queryParams.set('search', params.search);
                if (params && 'applicationPurpose' in params && params.applicationPurpose) queryParams.set('applicationPurpose', params.applicationPurpose);
                const qs = queryParams.toString();
                return {
                    url: `/export/profile-pictures${qs ? `?${qs}` : ''}`,
                    method: 'GET',
                    responseHandler: (response: any) => response.blob()
                };
            },
        }),
        // Invitation Endpoints
        getInvitationTemplates: builder.query<InvitationTemplate[], void>({
            query: () => '/invitations/templates',
            transformResponse: (response: any) => response.data || response,
            providesTags: ['Invitation'],
        }),
        getInvitationTemplateById: builder.query<InvitationTemplate, number>({
            query: (id) => `/invitations/templates/${id}`,
            transformResponse: (response: any) => response.data || response,
            providesTags: (result, error, id) => [{ type: 'Invitation', id }],
        }),
        createInvitationTemplate: builder.mutation<InvitationTemplate, CreateInvitationTemplatePayload>({
            query: (payload) => ({
                url: '/invitations/templates',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: ['Invitation'],
        }),
        updateInvitationTemplate: builder.mutation<InvitationTemplate, { id: number; data: Partial<CreateInvitationTemplatePayload> }>({
            query: ({ id, data }) => ({
                url: `/invitations/templates/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Invitation'],
        }),
        deleteInvitationTemplate: builder.mutation<void, number>({
            query: (id) => ({
                url: `/invitations/templates/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Invitation'],
        }),

        // LetterConfig Endpoints
        getLetterConfigs: builder.query<LetterConfig[], void>({
            query: () => '/invitations/configs',
            transformResponse: (response: any) => response.data || response,
            providesTags: ['Invitation'],
        }),
        getLetterConfigById: builder.query<LetterConfig, number>({
            query: (id) => `/invitations/configs/${id}`,
            transformResponse: (response: any) => response.data || response,
            providesTags: (result, error, id) => [{ type: 'Invitation', id }],
        }),
        createLetterConfig: builder.mutation<LetterConfig, CreateLetterConfigPayload>({
            query: (payload) => ({
                url: '/invitations/configs',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: ['Invitation'],
        }),
        updateLetterConfig: builder.mutation<LetterConfig, { id: number; data: Partial<CreateLetterConfigPayload> }>({
            query: ({ id, data }) => ({
                url: `/invitations/configs/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Invitation'],
        }),
        deleteLetterConfig: builder.mutation<void, number>({
            query: (id) => ({
                url: `/invitations/configs/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Invitation'],
        }),

        // Bulk Sending
        bulkSendInvitations: builder.mutation<any, { configId: number; users: any[] }>({
            query: (payload) => ({
                url: '/invitations/bulk-send',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: ['Invitation'],
        }),
        getSentInvitationLogs: builder.query<SentInvitationLog[], void>({
            query: () => '/invitations/sent-logs', // You might need to add this route to backend if not exists
            transformResponse: (response: any) => response.data || response,
            providesTags: ['Invitation'],
        }),
        // Badge Configurations
        getBadgeConfigs: builder.query<BadgeConfig[], void>({
            query: () => '/badges/configs',
            transformResponse: (response: any) => response.data || response,
            providesTags: ['Badge'],
        }),
        getBadgeConfigById: builder.query<BadgeConfig, number>({
            query: (id) => `/badges/configs/${id}`,
            transformResponse: (response: any) => response.data || response,
            providesTags: (_result, _error, id) => [{ type: 'Badge', id }],
        }),
        createBadgeConfig: builder.mutation<BadgeConfig, CreateBadgeConfigPayload>({
            query: (payload) => ({
                url: '/badges/configs',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: ['Badge'],
        }),
        updateBadgeConfig: builder.mutation<BadgeConfig, { id: number; data: Partial<CreateBadgeConfigPayload> }>({
            query: ({ id, data }) => ({
                url: `/badges/configs/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Badge'],
        }),
        deleteBadgeConfig: builder.mutation<void, number>({
            query: (id) => ({
                url: `/badges/configs/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Badge'],
        }),
        getBadgeProfileByHash: builder.query<BadgeProfile, string>({
            query: (hash) => `/badges/profile/${hash}`,
            transformResponse: (response: any) => response.data || response,
        }),
        getPublicBadgeProfileByAppId: builder.query<any, number | string | { applicationId: number | string; memberId?: number | string }>({
            query: (arg) => {
                if (typeof arg === 'object' && arg !== null) {
                    return `/badges/public/application/${arg.applicationId}${arg.memberId ? `?memberId=${arg.memberId}` : ''}`;
                }
                return `/badges/public/application/${arg}`;
            },
            transformResponse: (response: any) => response.data || response,
        }),
        bulkGenerateBadges: builder.mutation<Blob, { applicationIds: number[]; configId?: number }>({
            query: (body) => ({
                url: '/badges/bulk',
                method: 'POST',
                body,
                responseHandler: (response: any) => response.blob(),
            }),
        }),
        getBadgeHistory: builder.query<GeneratedBadge[], void>({
            query: () => '/badges/history',
            transformResponse: (response: any) => response.data,
            providesTags: ['Badge']
        }),
        downloadBadge: builder.mutation<Blob, number>({
            query: (id) => ({
                url: `/badges/download/${id}`,
                method: 'GET',
                responseHandler: (response: any) => response.blob(),
            }),
        }),
        generateBadge: builder.mutation<{ success: boolean; message: string; data: any }, number>({
            query: (id) => ({
                url: `/badges/generate/${id}`,
                method: 'POST',
            }),
            invalidatesTags: ['Badge', 'Application'],
        }),
        getApplicationsWithBadgeStatus: builder.query<ApplicationsWithBadgeStatusResponse['data'], { page?: number; limit?: number; search?: string; status?: 'all' | 'generated' | 'ungenerated' }>({
            query: ({ page = 1, limit = 10, search = '', status = 'all' }) => `/badges/applications?page=${page}&limit=${limit}&search=${search}&status=${status}`,
            transformResponse: (response: ApplicationsWithBadgeStatusResponse) => response.data,
            providesTags: ['Badge', 'Application']
        }),

        // Organization User Management (ORG_ADMIN)
        getOrganizationUsers: builder.query<{ users: User[]; total: number; currentPage: number; totalPages: number }, { page?: number; limit?: number; search?: string; roleId?: number; organizationId?: number }>({
            query: ({ page = 1, limit = 10, search, roleId, organizationId }) => {
                const params = new URLSearchParams({
                    page: page.toString(),
                    limit: limit.toString(),
                });
                if (search) params.append('search', search);
                if (roleId) params.append('roleId', roleId.toString());
                if (organizationId) params.append('organizationId', organizationId.toString());
                return `/organization/users?${params}`;
            },
            transformResponse: (response: any) => response.data,
            providesTags: ['User'],
        }),
        createOrganizationUser: builder.mutation<User, { fullName: string; email: string; password: string; roleId: number; organizationId?: number; embassyId?: number }>({
            query: (body) => ({
                url: '/organization/users',
                method: 'POST',
                body,
            }),
            transformResponse: (response: any) => response.data,
            invalidatesTags: ['User'],
        }),
        updateOrganizationUser: builder.mutation<User, { id: number; data: { fullName?: string; email?: string; roleId?: number; status?: 'ACTIVE' | 'INACTIVE'; organizationId?: number; embassyId?: number } }>({
            query: ({ id, data }) => ({
                url: `/organization/users/${id}`,
                method: 'PUT',
                body: data,
            }),
            transformResponse: (response: any) => response.data,
            invalidatesTags: ['User'],
        }),
        deleteOrganizationUser: builder.mutation<void, { id: number; organizationId?: number }>({
            query: ({ id, organizationId }) => ({
                url: `/organization/users/${id}`,
                method: 'DELETE',
                params: organizationId ? { organizationId } : undefined
            }),
            invalidatesTags: ['User'],
        }),

        // Roles Endpoints
        getRoles: builder.query<{ roles: Role[]; total: number; currentPage: number; totalPages: number }, { page?: number; limit?: number; search?: string } | void>({
            query: (params) => {
                if (!params) return '/roles';
                const { page = 1, limit = 30, search } = params;
                const queryParams = new URLSearchParams({
                    page: page.toString(),
                    limit: limit.toString(),
                });
                if (search) queryParams.append('search', search);
                return `/roles?${queryParams.toString()}`;
            },
            transformResponse: (response: any) => response.data || response,
            providesTags: ['Role'],
        }),
        createRole: builder.mutation<Role, { name: string; description?: string; organizationId?: number | null }>({
            query: (body) => ({
                url: '/roles',
                method: 'POST',
                body,
            }),
            transformResponse: (response: any) => response.data,
            invalidatesTags: ['Role'],
        }),
        updateRole: builder.mutation<Role, { id: number; data: { name?: string; description?: string; organizationId?: number | null } }>({
            query: ({ id, data }) => ({
                url: `/roles/${id}`,
                method: 'PUT',
                body: data,
            }),
            transformResponse: (response: any) => response.data,
            invalidatesTags: ['Role'],
        }),
        getOrganizationRoles: builder.query<Role[], number | void>({
            query: (organizationId) => {
                const url = '/organization/users/roles/available';
                return organizationId ? `${url}?organizationId=${organizationId}` : url;
            },
            transformResponse: (response: any) => response.data,
            providesTags: ['Role'],
        }),

        // Super Admin Dashboard Endpoints
        getSuperAdminOverview: builder.query<SuperAdminOverview, { formId?: number } | void>({
            query: (params) => ({
                url: '/super-admin/overview',
                params: params || {}
            }),
            transformResponse: (response: SuperAdminOverviewResponse) => response.data,
        }),
        getSuperAdminCharts: builder.query<SuperAdminCharts, { formId?: number } | void>({
            query: (params) => ({
                url: '/super-admin/charts',
                params: params || {}
            }),
            transformResponse: (response: SuperAdminChartsResponse) => response.data,
        }),
        getSuperAdminEntryExitStats: builder.query<EntryExitStats, { timeframe?: string; formId?: number }>({
            query: (params) => ({
                url: '/dashboard/entry-exit-stats',
                method: 'GET',
                params
            }),
            transformResponse: (response: EntryExitStatsResponse) => response.data,
        }),
        getSuperAdminStakeholders: builder.query<SuperAdminStakeholder[], { formId?: number } | void>({
            query: (params) => ({
                url: '/super-admin/stakeholders',
                params: params || {}
            }),
            transformResponse: (response: SuperAdminStakeholdersResponse) => response.data,
        }),
        getSuperAdminStakeholderStatus: builder.query<SuperAdminStakeholderStatus, { type?: 'ENTRY' | 'EXIT'; formId?: number } | void>({
            query: (params) => ({
                url: '/super-admin/stakeholder-status',
                params: params || {}
            }),
            transformResponse: (response: SuperAdminStakeholderStatusResponse) => response.data,
        }),
        getSuperAdminPerformance: builder.query<SuperAdminPerformance[], { formId?: number } | void>({
            query: (params) => ({
                url: '/super-admin/performance',
                params: params || {}
            }),
            transformResponse: (response: SuperAdminPerformanceResponse) => response.data,
        }),
        getAdminAnalytics: builder.query<AdminAnalyticsData, { formId?: number } | void>({
            query: (params) => ({
                url: '/admin/analytics',
                params: params || {}
            }),
            transformResponse: (response: AdminAnalyticsResponse) => response.data,
        }),
        getAdminEntryExitStats: builder.query<EntryExitStats, { timeframe?: string; formId?: number } | void>({
            query: (params) => ({
                url: '/admin/entry-exit-stats',
                method: 'GET',
                params: params || {}
            }),
            transformResponse: (response: EntryExitStatsResponse) => response.data,
        }),
        getAdminOfficerKPIs: builder.query<OfficerPerformanceResponse, { timeframe?: string }>({
            query: (params) => ({
                url: '/admin/officer-kpis',
                method: 'GET',
                params
            }),
            transformResponse: (response: any) => response.data,
        }),
        getSuperAdminOfficerPerformance: builder.query<OfficerPerformanceResponse, { timeframe?: string; formId?: number }>({
            query: (params) => ({
                url: '/super-admin/officer-performance',
                method: 'GET',
                params
            }),
            transformResponse: (response: any) => response.data,
        }),
        getSuperAdminCountryDistribution: builder.query<{ code: string; name: string; count: number }[], { filter?: 'ALL' | 'APPROVED' | 'ENTERED' | 'EXITED'; formId?: number } | void>({
            query: (params) => ({
                url: '/super-admin/country-distribution',
                params: params || {}
            }),
            transformResponse: (response: any) => response.data,
        }),
        // Entry Endpoints
        getEntries: builder.query<EntriesResponse, { page: number; limit: number; search?: string; status?: string }>({
            query: ({ page, limit, search, status }) => ({
                url: '/entry',
                params: { page, limit, search, status }
            }),
            providesTags: ['Entries']
        }),

        markAsEntered: builder.mutation<{ message: string; entry: JournalistEntry }, { applicationId: number; location?: string }>({
            query: (body) => ({
                url: '/entry/mark',
                method: 'POST',
                body
            }),
            invalidatesTags: ['Entries', 'SuperAdmin']
        }),

        markAsExited: builder.mutation<{ message: string; entry: JournalistEntry }, { applicationId: number }>({
            query: (body) => ({
                url: '/entry/mark-exit',
                method: 'POST',
                body
            }),
            invalidatesTags: ['Entries', 'SuperAdmin']
        }),

        getEntryStats: builder.query<{ totalEntered: number; totalExited: number }, void>({
            query: () => '/entry/stats'
        }),

        getApplicationMembers: builder.query<{ members: ApplicationMember[]; summary: any }, number>({
            query: (applicationId) => `/members/applications/${applicationId}/members`,
            transformResponse: (response: { success: boolean; data: { members: ApplicationMember[]; summary: any } }) => response.data,
            providesTags: ['ApplicationMember'],
        }),

        reviewApplicationMember: builder.mutation<ApplicationMember, { memberId: number; status: string; rejectionReason?: string }>({
            query: ({ memberId, status, rejectionReason }) => ({
                url: `/members/members/${memberId}/review`,
                method: 'PATCH',
                body: { status, rejectionReason },
            }),
            invalidatesTags: ['ApplicationMember', 'Application'],
        }),

        batchReviewApplicationMembers: builder.mutation<any, { applicationId: number; memberIds: number[]; status: string; rejectionReason?: string }>({
            query: ({ applicationId, memberIds, status, rejectionReason }) => ({
                url: `/members/applications/${applicationId}/members/batch-review`,
                method: 'POST',
                body: { memberIds, status, rejectionReason },
            }),
            invalidatesTags: ['ApplicationMember', 'Application'],
        }),

    }),
});

export const {
    useLoginMutation,
    useGetRolesQuery,
    useCreateRoleMutation,
    useUpdateRoleMutation,
    useGetPermissionsMatrixQuery,
    useGetCategoriesQuery,
    useCreatePermissionMutation,
    useCreateCategoryMutation,
    useUpdateCategoryMutation,
    useDeleteCategoryMutation,
    useTogglePermissionMutation,
    useBulkUpdatePermissionsMutation,
    useDeletePermissionMutation,
    useGetApplicationsQuery,
    useLazyGetApplicationsQuery,
    useGetApplicationByIdQuery,
    useGetEmbassiesQuery,
    useGetCountriesQuery,
    useCreateEmbassyMutation,
    useUpdateEmbassyMutation,
    useDeleteEmbassyMutation,
    useUpdateApplicationStatusMutation,
    useApproveWorkflowStepMutation,
    useActivateExitWorkflowMutation,
    useGetApprovedApplicationsQuery,
    useLazyGetApprovedApplicationsQuery,
    useGetWorkflowApplicationsQuery,
    useLazyGetWorkflowApplicationsQuery,
    useGetOrganizationsQuery,
    useCreateOrganizationMutation,
    useUpdateOrganizationMutation,
    useGetUsersQuery,
    useCreateUserMutation,
    useUpdateUserMutation,
    useGetFormFieldTemplatesQuery,
    useGetEmailTemplatesQuery,
    useGetEmailTemplateByIdQuery,
    useCreateEmailTemplateMutation,
    useUpdateEmailTemplateMutation,
    useDeleteEmailTemplateMutation,
    useSetDefaultEmailTemplateMutation,
    useGetLandingPageSettingsQuery,
    useCreateLandingPageSettingsMutation,
    useDeleteLandingPageSettingsMutation,
    useGetAnnouncementsForManagementQuery,
    useCreateAnnouncementMutation,
    useUpdateAnnouncementMutation,
    useDeleteAnnouncementMutation,
    useUpdateEquipmentStatusMutation,
    useAddEquipmentMutation,
    useUpdateEquipmentMutation,
    useDeleteEquipmentMutation,
    useGetEquipmentByApplicationQuery,
    useGetEntryWorkflowApplicationsQuery,
    useGetExitWorkflowApplicationsQuery,
    useInitializeExitWorkflowMutation,
    useGetApplicationPhaseStatusQuery,
    useCreateManualApplicationMutation,

    // Notifications
    useGetNotificationsQuery,
    useGetUnreadNotificationCountQuery,
    useMarkNotificationAsReadMutation,
    useMarkAllNotificationsAsReadMutation,


    // New Workflow hooks
    useGetWorkflowStepsQuery,
    useCreateWorkflowStepMutation,
    useUpdateWorkflowStepMutation,
    useDeleteWorkflowStepMutation,
    useBulkUpdateWorkflowStepsMutation,
    useGetUserApplicationHistoryQuery,
    // Forms
    useGetFormsQuery,
    useGetFormByIdQuery,
    useLazyGetFormByIdQuery,
    useUpdateFormMutation,
    useDeleteFormMutation,
    useCreateFormMutation,
    // Badge Templates
    useGetBadgeTemplatesQuery,
    useCreateBadgeTemplateMutation,
    useUpdateBadgeTemplateMutation,
    useDeleteBadgeTemplateMutation,
    // Invitation Hooks
    useGetInvitationTemplatesQuery,
    useCreateInvitationTemplateMutation,
    useUpdateInvitationTemplateMutation,
    useDeleteInvitationTemplateMutation,
    useGetInvitationTemplateByIdQuery,
    // LetterConfig Hooks
    useGetLetterConfigsQuery,
    useGetLetterConfigByIdQuery,
    useCreateLetterConfigMutation,
    useUpdateLetterConfigMutation,
    useDeleteLetterConfigMutation,
    useBulkSendInvitationsMutation,
    useGetSentInvitationLogsQuery,
    // Badge Config Hooks
    useGetBadgeConfigsQuery,
    useGetBadgeConfigByIdQuery,
    useCreateBadgeConfigMutation,
    useUpdateBadgeConfigMutation,
    useDeleteBadgeConfigMutation,
    useGetBadgeProfileByHashQuery,
    useGetPublicBadgeProfileByAppIdQuery,
    useBulkGenerateBadgesMutation,
    useGetBadgeHistoryQuery,
    useDownloadBadgeMutation,
    useGenerateBadgeMutation,
    useGetApplicationsWithBadgeStatusQuery,
    // Dashboard Hooks
    useGetDashboardFormsQuery,
    useGetDashboardDataQuery,

    // Super Admin Dashboard Hooks
    useGetSuperAdminOverviewQuery,
    useGetSuperAdminChartsQuery,
    useGetSuperAdminEntryExitStatsQuery,
    useGetSuperAdminStakeholdersQuery,
    useGetSuperAdminStakeholderStatusQuery,
    useGetSuperAdminPerformanceQuery,
    useGetAdminAnalyticsQuery,
    useGetAdminEntryExitStatsQuery,

    useGetAdminOfficerKPIsQuery,
    useGetSuperAdminOfficerPerformanceQuery,
    useGetSuperAdminCountryDistributionQuery,

    // API Management Hooks
    useGetApiProvidersQuery,
    useCreateApiProviderMutation,
    useUpdateApiProviderMutation,
    useDeleteApiProviderMutation,
    useGetIntegrationsQuery,
    useGetApplicationWebhooksQuery,
    useCreateApplicationWebhookMutation,
    useUpdateApplicationWebhookMutation,
    useRetryApplicationWebhookDeliveryMutation,
    useCreateIntegrationMutation,
    useUpdateIntegrationMutation,
    useDeleteIntegrationMutation,
    useChangePasswordMutation,

    // Organization User Management Hooks
    useGetOrganizationUsersQuery,
    useCreateOrganizationUserMutation,
    useUpdateOrganizationUserMutation,
    useDeleteOrganizationUserMutation,
    useGetOrganizationRolesQuery,


    // Airline Office Hooks
    useGetAirlineOfficesQuery,
    useCreateAirlineOfficeMutation,
    useUpdateAirlineOfficeMutation,
    useDeleteAirlineOfficeMutation,
    useGetRegistrationStatsQuery,
    useGetManualApplicationsQuery,
    useUpdateApplicationMutation,
    useUpdateManualApplicationMutation,
    useGetAccreditationStatusesQuery,
    useResendAccreditationMutation,
    useSyncAccreditationMutation,
    useLazyExportProfilePicturesQuery,
    useGetEntriesQuery,
    useMarkAsEnteredMutation,
    useMarkAsExitedMutation,
    useGetEntryStatsQuery,
    useGetApplicationMembersQuery,
    useReviewApplicationMemberMutation,
    useBatchReviewApplicationMembersMutation,
} = api;

// Entry Management
// -----------------------------------------------------------------------------
export interface JournalistEntry {
    id: number;
    applicationId: number;
    application?: Application;
    entryDate?: string;
    enteredBy?: number;
    exitDate?: string;
    exitedBy?: number;
    location?: string;
    status: 'PENDING' | 'ENTERED' | 'EXITED';
    createdAt: string;
    updatedAt: string;
}

export interface EntriesResponse {
    total: number;
    totalPages: number;
    currentPage: number;
    entries: Application[]; // The controller returns Applications with journalistEntry included
}



