import React, { useMemo, useState } from 'react';
import {
    ApplicationWebhookConfig,
    ApplicationWebhookDelivery,
    ApplicationWebhookSavePayload,
    useCreateApplicationWebhookMutation,
    useGetApplicationWebhooksQuery,
    useGetFormByIdQuery,
    useGetFormsQuery,
    useRetryApplicationWebhookDeliveryMutation,
    useUpdateApplicationWebhookMutation
} from '@/store/services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Loader2, Plus, RefreshCw, ShieldCheck } from 'lucide-react';

type MappingKey = 'fullName' | 'outlet' | 'role' | 'accreditationTier' | 'nationality' | 'passportOrPressId' | 'photoUrl';
type PersonMapping = { lead: string; member: string };

const mappingFields: Array<{ key: MappingKey; label: string }> = [
    { key: 'fullName', label: 'Full name' },
    { key: 'outlet', label: 'Outlet / organization' },
    { key: 'role', label: 'Role / title' },
    { key: 'accreditationTier', label: 'Accreditation / badge tier' },
    { key: 'nationality', label: 'Nationality' },
    { key: 'passportOrPressId', label: 'Passport / press ID' },
    { key: 'photoUrl', label: 'Photo URL / reference' }
];

const defaultMapping: Record<MappingKey, PersonMapping> = {
    fullName: { lead: 'application.user.fullName', member: 'person.fullName' },
    outlet: { lead: '', member: '' },
    role: { lead: '', member: 'person.role' },
    accreditationTier: { lead: '', member: '' },
    nationality: { lead: '', member: 'person.nationality' },
    passportOrPressId: { lead: '', member: 'person.passportNumber' },
    photoUrl: { lead: '', member: 'person.photoUrl' }
};

const builtInSources = [
    { value: 'person.fullName', label: 'Person: full name' },
    { value: 'person.email', label: 'Person: email' },
    { value: 'person.role', label: 'Person: role / title' },
    { value: 'person.nationality', label: 'Person: nationality' },
    { value: 'person.passportNumber', label: 'Person: passport / press ID' },
    { value: 'person.photoUrl', label: 'Person: photo URL' },
    { value: 'application.user.fullName', label: 'Lead applicant: full name' },
    { value: 'application.user.email', label: 'Lead applicant: email' }
];

interface ApplicationWebhookManagerProps {
    readOnly?: boolean;
}

export default function ApplicationWebhookManager({ readOnly = false }: ApplicationWebhookManagerProps) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<ApplicationWebhookConfig | null>(null);
    const [formId, setFormId] = useState('');
    const [endpoint, setEndpoint] = useState('');
    const [authType, setAuthType] = useState<'BEARER' | 'API_KEY'>('BEARER');
    const [authHeaderName, setAuthHeaderName] = useState('X-API-Key');
    const [secret, setSecret] = useState('');
    const [isActive, setIsActive] = useState(true);
    const [mapping, setMapping] = useState<Record<MappingKey, PersonMapping>>(defaultMapping);
    const { data: forms = [], isLoading: formsLoading } = useGetFormsQuery();
    const { data, isLoading, isError } = useGetApplicationWebhooksQuery();
    const [createWebhook, { isLoading: isCreating }] = useCreateApplicationWebhookMutation();
    const [updateWebhook, { isLoading: isUpdating }] = useUpdateApplicationWebhookMutation();
    const [retryDelivery] = useRetryApplicationWebhookDeliveryMutation();
    const formDetailQuery = useGetFormByIdQuery(formId, { skip: !formId });
    const loading = isCreating || isUpdating;

    const fieldOptions = useMemo(() => {
        const detail = formDetailQuery.data;
        const allFields = [
            ...(Array.isArray(detail?.uncategorizedFields) ? detail.uncategorizedFields : []),
            ...(Array.isArray(detail?.categories) ? detail.categories.flatMap((category: any) => category.fields || []) : [])
        ];
        const dynamicOptions = allFields.flatMap((field: any) => {
            const label = field.label || field.field_name;
            const options = [{
                value: `application.formData.${field.field_name}`,
                label: `Application: ${label}`
            }];
            if (field.applies_to_crew) {
                options.push({
                    value: `person.memberData.${field.field_name}`,
                    label: `Person / crew: ${label}`
                });
            }
            return options;
        });
        return [...builtInSources, ...dynamicOptions];
    }, [formDetailQuery.data]);

    const openCreate = () => {
        setEditing(null);
        setFormId('');
        setEndpoint('');
        setAuthType('BEARER');
        setAuthHeaderName('X-API-Key');
        setSecret('');
        setIsActive(true);
        setMapping(defaultMapping);
        setDialogOpen(true);
    };

    const openEdit = (config: ApplicationWebhookConfig) => {
        setEditing(config);
        setFormId(String(config.formId));
        setEndpoint(config.endpoint);
        setAuthType(config.authType);
        setAuthHeaderName(config.authHeaderName || 'X-API-Key');
        setSecret('');
        setIsActive(config.isActive);
        const currentMapping = { ...defaultMapping };
        for (const field of mappingFields) {
            const saved = config.fieldMapping[field.key];
            if (typeof saved === 'string') {
                currentMapping[field.key] = { lead: saved, member: saved };
            } else if (saved && typeof saved === 'object') {
                currentMapping[field.key] = {
                    lead: saved.lead || '',
                    member: saved.member || ''
                };
            }
        }
        setMapping(currentMapping);
        setDialogOpen(true);
    };

    const saveConfig = async () => {
        if (!formId || !endpoint.trim() || !mapping.fullName.lead || !mapping.fullName.member) {
            toast.error('Choose a form, endpoint, and full-name sources for both lead applicants and crew members');
            return;
        }
        if (!editing && !secret) {
            toast.error('Enter the bearer token or API key');
            return;
        }

        const payload: ApplicationWebhookSavePayload = {
            formId: Number(formId),
            endpoint: endpoint.trim(),
            authType,
            authHeaderName: authHeaderName.trim() || 'X-API-Key',
            secret: secret || undefined,
            fieldMapping: mapping,
            isActive
        };
        try {
            if (editing) {
                await updateWebhook({ id: editing.id, data: payload }).unwrap();
                toast.success('Approval webhook updated');
            } else {
                await createWebhook(payload).unwrap();
                toast.success('Approval webhook created');
            }
            setDialogOpen(false);
        } catch (error: any) {
            toast.error(error?.data?.message || 'Could not save webhook configuration');
        }
    };

    const toggleActive = async (config: ApplicationWebhookConfig) => {
        try {
            await updateWebhook({
                id: config.id,
                data: {
                    formId: config.formId,
                    endpoint: config.endpoint,
                    authType: config.authType,
                    authHeaderName: config.authHeaderName,
                    fieldMapping: config.fieldMapping,
                    isActive: !config.isActive
                }
            }).unwrap();
            toast.success(config.isActive ? 'Webhook paused' : 'Webhook enabled');
        } catch (error: any) {
            toast.error(error?.data?.message || 'Could not update webhook status');
        }
    };

    const retry = async (configId: number, deliveryId: number) => {
        try {
            await retryDelivery({ configId, deliveryId }).unwrap();
            toast.success('Delivery queued for retry');
        } catch (error: any) {
            toast.error(error?.data?.message || 'Could not retry delivery');
        }
    };

    const configuredFormIds = new Set((data?.configs || []).map(config => config.formId));

    return (
        <div className="space-y-6">
            <Card className="border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex gap-3">
                        <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-blue-700" />
                        <div>
                            <h2 className="font-semibold text-slate-900">Application approval webhooks</h2>
                            <p className="mt-1 text-sm text-slate-600">
                                Send one mapped person record for the lead applicant and each crew member only when the overall application becomes approved.
                            </p>
                        </div>
                    </div>
                    <Button disabled={readOnly} onClick={openCreate} className="shrink-0">
                        <Plus className="mr-2 h-4 w-4" /> Configure form
                    </Button>
                </CardContent>
            </Card>

            {isError && <p className="text-sm text-red-600">Webhook configuration and delivery history could not be loaded.</p>}
            {isLoading ? (
                <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-blue-600" /></div>
            ) : data?.configs.length ? (
                <div className="grid gap-5 lg:grid-cols-2">
                    {data.configs.map(config => {
                        const deliveries = (data.deliveries || []).filter(item => item.configId === config.id);
                        return (
                            <Card key={config.id} className="overflow-hidden">
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <CardTitle className="truncate text-lg">{config.form?.name || `Form ${config.formId}`}</CardTitle>
                                            <CardDescription className="mt-1 break-all">{config.endpoint}</CardDescription>
                                        </div>
                                        <Badge variant={config.isActive ? 'default' : 'secondary'}>{config.isActive ? 'Active' : 'Paused'}</Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
                                        <span>{config.authType === 'BEARER' ? 'Bearer token' : `API key header: ${config.authHeaderName}`}</span>
                                        <span>{config.hasSecret ? 'Credential stored securely' : 'Credential missing'}</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" disabled={readOnly} onClick={() => openEdit(config)}>Edit</Button>
                                        <Button variant="outline" size="sm" disabled={readOnly} onClick={() => void toggleActive(config)}>
                                            {config.isActive ? 'Pause' : 'Enable'}
                                        </Button>
                                    </div>
                                    <div className="border-t pt-3">
                                        <h3 className="mb-2 text-sm font-semibold text-slate-800">Recent deliveries</h3>
                                        {deliveries.length ? (
                                            <div className="space-y-2">
                                                {deliveries.slice(0, 5).map((delivery: ApplicationWebhookDelivery) => (
                                                    <div key={delivery.id} className="rounded-md bg-slate-50 p-2.5 text-xs">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <span className="font-medium">Application #{delivery.applicationId}</span>
                                                            <div className="flex items-center gap-2">
                                                                <Badge variant={delivery.status === 'DELIVERED' ? 'default' : delivery.status === 'FAILED' ? 'destructive' : 'secondary'}>
                                                                    {delivery.status}{delivery.responseStatus ? ` · HTTP ${delivery.responseStatus}` : ''}
                                                                </Badge>
                                                                {delivery.status === 'FAILED' && !readOnly && (
                                                                    <Button
                                                                        size="sm"
                                                                        variant="ghost"
                                                                        className="h-7 px-2"
                                                                        onClick={() => void retry(config.id, delivery.id)}
                                                                    >
                                                                        <RefreshCw className="mr-1 h-3 w-3" /> Retry
                                                                    </Button>
                                                                )}
                                                            </div>
                                                        </div>
                                                        {delivery.lastError && <p className="mt-1 break-words text-red-700">{delivery.lastError}</p>}
                                                    </div>
                                                ))}
                                            </div>
                                        ) : <p className="text-xs text-slate-500">No delivery attempts yet.</p>}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            ) : (
                <Card><CardContent className="py-12 text-center text-sm text-slate-500">No per-form approval webhooks configured yet.</CardContent></Card>
            )}

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Edit approval webhook' : 'Configure approval webhook'}</DialogTitle>
                        <DialogDescription>
                            Delivery is near real time. Failed records are retained with the HTTP response and can be retried.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-2">
                        <div className="grid gap-2">
                            <Label>Event form</Label>
                            <Select value={formId} onValueChange={setFormId} disabled={Boolean(editing) || formsLoading}>
                                <SelectTrigger><SelectValue placeholder={formsLoading ? 'Loading forms...' : 'Select a form'} /></SelectTrigger>
                                <SelectContent>
                                    {forms.map(form => (
                                        <SelectItem
                                            key={form.form_id}
                                            value={String(form.form_id)}
                                            disabled={!editing && configuredFormIds.has(form.form_id)}
                                        >
                                            {form.name}{configuredFormIds.has(form.form_id) && !editing ? ' (configured)' : ''}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="webhook-endpoint">HTTPS endpoint</Label>
                            <Input id="webhook-endpoint" type="url" value={endpoint} onChange={event => setEndpoint(event.target.value)} placeholder="https://partner.example/api/badges" />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label>Authentication</Label>
                                <Select value={authType} onValueChange={value => setAuthType(value as 'BEARER' | 'API_KEY')}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="BEARER">Bearer token</SelectItem>
                                        <SelectItem value="API_KEY">API key header</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            {authType === 'API_KEY' && (
                                <div className="grid gap-2">
                                    <Label htmlFor="webhook-header">API key header name</Label>
                                    <Input id="webhook-header" value={authHeaderName} onChange={event => setAuthHeaderName(event.target.value)} placeholder="X-API-Key" />
                                </div>
                            )}
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="webhook-secret">{authType === 'BEARER' ? 'Bearer token' : 'API key'}</Label>
                            <Input
                                id="webhook-secret"
                                type="password"
                                autoComplete="new-password"
                                value={secret}
                                onChange={event => setSecret(event.target.value)}
                                placeholder={editing ? 'Leave blank to keep the current credential' : 'Enter the credential'}
                            />
                            {editing && <p className="text-xs text-slate-500">The saved credential is never returned to the browser.</p>}
                        </div>
                        <div className="grid gap-3 border-t pt-4">
                            <div>
                                <h3 className="font-semibold">Person payload field mapping</h3>
                                <p className="text-xs text-slate-500">Each selected source is evaluated separately for the lead applicant and every crew member.</p>
                            </div>
                            {mappingFields.map(field => (
                                <div key={field.key} className="grid gap-2 border-b pb-3 last:border-0 sm:grid-cols-[180px_1fr]">
                                    <Label className="pt-2">{field.label}{field.key === 'fullName' ? ' *' : ''}</Label>
                                    <div className="grid gap-2 sm:grid-cols-2">
                                        {(['lead', 'member'] as const).map(personType => (
                                            <div key={personType} className="space-y-1">
                                                <Label className="text-xs text-slate-500">{personType === 'lead' ? 'Lead applicant' : 'Crew member'}</Label>
                                                <Select
                                                    value={mapping[field.key][personType] || 'unmapped'}
                                                    onValueChange={value => setMapping(current => ({
                                                        ...current,
                                                        [field.key]: {
                                                            ...current[field.key],
                                                            [personType]: value === 'unmapped' ? '' : value
                                                        }
                                                    }))}
                                                >
                                                    <SelectTrigger><SelectValue placeholder="Choose source field" /></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="unmapped">Not mapped</SelectItem>
                                                        {fieldOptions.map(option => (
                                                            <SelectItem key={`${field.key}-${personType}-${option.value}`} value={option.value}>{option.label}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={isActive} onChange={event => setIsActive(event.target.checked)} />
                            Enable webhook after saving
                        </label>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                        <Button onClick={() => void saveConfig()} disabled={readOnly || loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save webhook
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
