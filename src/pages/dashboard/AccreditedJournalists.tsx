import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Search, RefreshCw, Download, Loader2, Image as ImageIcon, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { CountrySelect } from '@/components/ui/country-select';
import {
    useGetApprovedApplicationsQuery,
    useUpdateApplicationStatusMutation,
    useLazyExportProfilePicturesQuery,
    useLazyGetApprovedApplicationsQuery,
    useGetFormsQuery,
    useGetFormByIdQuery,
    ApplicationStatus,
    ApplicationMember
} from '@/store/services/api';
import { toast } from 'sonner';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useAuth, UserRole } from '@/auth/context';
import en from 'react-phone-number-input/locale/en';
import { exportJournalistsToCSV, exportJournalistsToPDF } from '@/lib/export-utils';
import { FormFilter } from '@/components/dashboard/FormFilter';

export function AccreditedJournalists() {
    const [searchTerm, setSearchTerm] = useState('');
    const [date, setDate] = useState('');
    const [selectedCountry, setSelectedCountry] = useState('');
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedFormId, setSelectedFormId] = useState<string | undefined>(undefined);
    const [applicationPurposeFilter, setApplicationPurposeFilter] = useState<string | undefined>(undefined);
    const { user, checkPermission } = useAuth();
    const navigate = useNavigate();
    const isReadOnly = user?.role === UserRole.NISS_OFFICER;

    // Resolve active form: selected or default published
    const { data: forms } = useGetFormsQuery();
    const activeFormId = selectedFormId ? Number(selectedFormId) : forms?.find((f) => f.status === 'PUBLISHED')?.form_id;
    const { data: activeFormDetails } = useGetFormByIdQuery(activeFormId?.toString() || '', { skip: !activeFormId });

    // Derive application_purpose options from active form fields
    const allFormFields = [
        ...(activeFormDetails?.FormFields || []),
        ...(activeFormDetails?.uncategorizedFields || []),
        ...((activeFormDetails?.categories || []).flatMap((category: any) => category.fields || []))
    ];
    const applicationPurposeField = allFormFields.find((field: any) => field.field_name === 'application_purpose');
    const purposeOptions: string[] = (() => {
        const fieldOptions = applicationPurposeField?.field_options;
        if (!fieldOptions) return [];
        if (Array.isArray(fieldOptions?.options)) return fieldOptions.options;
        if (typeof fieldOptions === 'string') {
            try {
                const parsed = JSON.parse(fieldOptions);
                return Array.isArray(parsed?.options) ? parsed.options : [];
            } catch { return []; }
        }
        return [];
    })();
    const firstPurposeOption = purposeOptions[0];

    useEffect(() => {
        if (!purposeOptions.length) {
            if (applicationPurposeFilter !== undefined) setApplicationPurposeFilter(undefined);
            return;
        }
        if (!applicationPurposeFilter || (!purposeOptions.includes(applicationPurposeFilter) && applicationPurposeFilter !== 'ALL')) {
            setApplicationPurposeFilter('ALL');
        }
    }, [applicationPurposeFilter, firstPurposeOption, purposeOptions]);

    const mapPurposeFilter = () => {
        if (!applicationPurposeFilter || applicationPurposeFilter === 'ALL') return undefined;
        return applicationPurposeFilter;
    };

    // API Hooks
    const { data, isLoading, refetch } = useGetApprovedApplicationsQuery({
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm,
        country: selectedCountry,
        date: date,
        formId: activeFormId,
        applicationPurpose: mapPurposeFilter()
    });

    const [updateStatus, { isLoading: isUpdating }] = useUpdateApplicationStatusMutation();
    const [triggerExport, { isFetching: isExportingPhotos }] = useLazyExportProfilePicturesQuery();
    const [fetchAllForExport, { isFetching: isExportingCSVPDF }] = useLazyGetApprovedApplicationsQuery();

    const applications = data?.applications || [];
    const totalPages = data?.totalPages || 1;
    const total = data?.total || 0;
    const normalizedSearch = searchTerm.trim().toLowerCase();
    const applicationRows = applications.flatMap((application) => {
        const applicantName = `${application.formData?.first_name || ''} ${application.formData?.last_name || ''}`.trim();
        const applicantValues = [
            applicantName,
            application.formData?.first_name,
            application.formData?.last_name,
            application.formData?.email,
            application.formData?.passport_number,
            application.formData?.passportNumber,
            application.user?.fullName,
            application.user?.email
        ];
        const matchesApplicant = !normalizedSearch || applicantValues.some((value) =>
            String(value || '').toLowerCase().includes(normalizedSearch)
        );
        const matchingMembers = normalizedSearch
            ? (application.members || []).filter((member) =>
                [member.fullName, member.email, member.passportNumber].some((value) =>
                    String(value || '').toLowerCase().includes(normalizedSearch)
                )
            )
            : [];
        return [
            ...(matchesApplicant ? [{ application, member: null as ApplicationMember | null }] : []),
            ...matchingMembers.map((member) => ({ application, member }))
        ];
    });

    const countryName = (code: string) => en[code as keyof typeof en] || code;

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    const handleStatusChange = async (applicationId: number, newStatus: ApplicationStatus) => {
        try {
            await updateStatus({ applicationId, status: newStatus }).unwrap();
            toast.success(`Status updated to ${newStatus}`);
            refetch();
        } catch (error) {
            toast.error('Failed to update status');
            console.error(error);
        }
    };

    const getStatusBadge = (status: string) => {
        const statusConfig = {
            APPROVED: { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-600', label: 'Approved' },
            SUBMITTED: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-600', label: 'Submitted' },
            REJECTED: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-600', label: 'Rejected' },
            IN_REVIEW: { bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-600', label: 'In Review' },
        };
        const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.SUBMITTED;
        return (
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
                {config.label}
            </span>
        );
    };

    // Export handlers
    const handleExportCSV = async () => {
        const result = await fetchAllForExport({
            page: 1,
            limit: 10000,
            search: searchTerm,
            country: selectedCountry,
            date: date,
            formId: activeFormId,
            applicationPurpose: mapPurposeFilter()
        });
        exportJournalistsToCSV(result.data?.applications || []);
    };

    const handleExportPDF = async () => {
        const result = await fetchAllForExport({
            page: 1,
            limit: 10000,
            search: searchTerm,
            country: selectedCountry,
            date: date,
            formId: activeFormId,
            applicationPurpose: mapPurposeFilter()
        });
        exportJournalistsToPDF(result.data?.applications || []);
    };

    const handleExportProfilePictures = async () => {
        try {
            const blob = await triggerExport({
                formId: activeFormId,
                country: selectedCountry || undefined,
                date: date || undefined,
                search: searchTerm || undefined,
                applicationPurpose: mapPurposeFilter()
            }).unwrap();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `accredited_photos_${new Date().toISOString().split('T')[0]}.zip`);
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
            window.URL.revokeObjectURL(url);
            toast.success('Profile pictures exported successfully');
        } catch (error) {
            toast.error('Failed to export profile pictures');
            console.error('Export photos failed:', error);
        }
    };

    if (isLoading) {
        return (
            <div className="flex h-96 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <p className="text-sm text-muted-foreground mb-1">&gt; Journalists</p>
                    <h2 className="text-2xl sm:text-3xl font-bold font-sans text-gray-900">Accredited Journalists</h2>
                    <p className="text-muted-foreground text-xs sm:text-sm">View and manage journalists who have been approved for entry.</p>
                </div>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                    <Button
                        variant="outline"
                        onClick={handleExportCSV}
                        disabled={isExportingCSVPDF}
                        className="gap-2 flex-1 sm:flex-none justify-center"
                    >
                        {isExportingCSVPDF ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                        Export CSV
                    </Button>
                    <Button
                        variant="outline"
                        onClick={handleExportPDF}
                        disabled={isExportingCSVPDF}
                        className="gap-2 flex-1 sm:flex-none justify-center"
                    >
                        {isExportingCSVPDF ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                        Export PDF
                    </Button>
                    <Button
                        variant="default"
                        onClick={handleExportProfilePictures}
                        disabled={isExportingPhotos}
                        className="gap-2 bg-blue-600 hover:bg-blue-700 flex-1 sm:flex-none justify-center"
                    >
                        {isExportingPhotos ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Exporting...
                            </>
                        ) : (
                            <>
                                <ImageIcon className="h-4 w-4" />
                                Export Photos
                            </>
                        )}
                    </Button>
                </div>
            </div>

            {/* Filter Section */}
            <Card className="bg-gray-50/50">
                <CardContent className="p-6 space-y-4">
                    {/* Row 1: Form + Purpose filters */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                        <div className="md:col-span-5 space-y-2">
                            <label className="text-sm font-medium">Event Form</label>
                            <FormFilter
                                value={selectedFormId}
                                onChange={(val) => {
                                    setSelectedFormId(val);
                                    setApplicationPurposeFilter(undefined);
                                    setCurrentPage(1);
                                }}
                                className="w-full"
                            />
                        </div>

                        {purposeOptions.length > 0 && (
                            <div className="md:col-span-4 space-y-2">
                                <label className="text-sm font-medium">Application Purpose</label>
                                <Select
                                    value={applicationPurposeFilter || 'ALL'}
                                    onValueChange={(val) => {
                                        setApplicationPurposeFilter(val);
                                        setCurrentPage(1);
                                    }}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="All purposes" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All Purposes</SelectItem>
                                        {purposeOptions.map((opt) => (
                                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>

                    {/* Row 2: Search, Country, Date, Actions */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                        <div className="md:col-span-4 space-y-2">
                            <label className="text-sm font-medium">Search</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                <input
                                    placeholder="Search applicant or crew by name, email, or passport..."
                                    className="w-full pl-9 pr-4 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                />
                            </div>
                        </div>

                        <div className="md:col-span-3 space-y-2">
                            <label className="text-sm font-medium">Country</label>
                            <CountrySelect
                                value={selectedCountry}
                                onChange={(val) => {
                                    setSelectedCountry(val);
                                    setCurrentPage(1);
                                }}
                                placeholder="All countries"
                            />
                        </div>

                        <div className="md:col-span-3 space-y-2">
                            <label className="text-sm font-medium">Date</label>
                            <input
                                type="date"
                                className="w-full h-11 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                value={date}
                                onChange={(e) => {
                                    setDate(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                        </div>

                        <div className="md:col-span-2 flex items-center gap-2">
                            <Button className="flex-1 bg-blue-700 hover:bg-blue-800 text-white h-11" onClick={() => refetch()}>
                                Filter
                            </Button>
                            <Button variant="ghost" size="icon" className="h-11 w-11" onClick={() => {
                                setSearchTerm('');
                                setDate('');
                                setSelectedCountry('');
                                setSelectedFormId(undefined);
                                setApplicationPurposeFilter(undefined);
                                setCurrentPage(1);
                            }}>
                                <RefreshCw className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Table */}
            <Card className="border-0 shadow-sm overflow-hidden bg-white">
                <div className="relative w-full overflow-x-auto scrollbar-thin scrollbar-thumb-gray-200">
                    <table className="w-full caption-bottom text-sm min-w-[700px]">
                        <thead className="[&_tr]:border-b">
                            <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground uppercase text-xs">No</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground uppercase text-xs">Fullname</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground uppercase text-xs hidden sm:table-cell">Country</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground uppercase text-xs hidden md:table-cell">Passport No</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground uppercase text-xs hidden lg:table-cell">Occupation</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground uppercase text-xs hidden xl:table-cell">Arrival</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground uppercase text-xs">Status</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground uppercase text-xs">Action</th>
                            </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                            {applicationRows.map(({ application, member }) => (
                                <tr key={`${application.id}-${member?.id ?? 'applicant'}`} className="border-b transition-colors hover:bg-muted/50">
                                    <td className="p-4 align-middle text-gray-500">{application.id}</td>
                                    <td className="p-4 align-middle font-bold text-slate-800">
                                        <div>{member?.fullName || `${application.formData?.first_name || ''} ${application.formData?.last_name || ''}`.trim() || application.user?.fullName}</div>
                                        {member && (
                                            <div className="mt-1 text-[10px] font-semibold text-indigo-700">
                                                Crew member · {application.form?.name || 'Crew application'}
                                            </div>
                                        )}
                                    </td>
                                    <td className="p-4 align-middle hidden sm:table-cell">
                                        <span className="flex items-center gap-2 font-medium text-slate-600">
                                            {member?.nationality || application.applyingFromCountry?.name || countryName(application.formData.country)}
                                        </span>
                                    </td>
                                    <td className="p-4 align-middle hidden md:table-cell font-medium text-slate-600">{member?.passportNumber || application.formData.passport_number || application.formData.passportNumber}</td>
                                    <td className="p-4 align-middle hidden lg:table-cell text-slate-500">{member?.roleInProduction || application.formData.occupation || 'N/A'}</td>
                                    <td className="p-4 align-middle hidden xl:table-cell">
                                        <div className="text-slate-500 font-medium">{application.formData.arrival_date ? new Date(application.formData.arrival_date).toLocaleDateString() : 'N/A'}</div>
                                    </td>
                                    <td className="p-4 align-middle">
                                        {getStatusBadge(application.status as string)}
                                    </td>
                                    <td className="p-4 align-middle">
                                        {checkPermission('application:view:by-id') && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => navigate(`/dashboard/journalists/${application.id}`, { state: { crewMemberId: member?.id } })}
                                                title="View Details"
                                            >
                                                <Eye className="h-4 w-4 text-gray-500 hover:text-blue-600" />
                                            </Button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {/* Pagination */}
                <div className="p-4 border-t flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-muted-foreground">
                            Showing {applications.length > 0 ? ((currentPage - 1) * itemsPerPage) + 1 : 0}-{Math.min(currentPage * itemsPerPage, total)} of {total}
                        </span>
                        <select
                            className="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"
                            value={itemsPerPage}
                            onChange={(e) => {
                                setItemsPerPage(Number(e.target.value));
                                setCurrentPage(1);
                            }}
                        >
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                        </select>
                    </div>

                    <div className="flex items-center gap-1">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                        >
                            &lt;
                        </Button>
                        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                            let page;
                            if (totalPages <= 5) {
                                page = i + 1;
                            } else if (currentPage <= 3) {
                                page = i + 1;
                            } else if (currentPage >= totalPages - 2) {
                                page = totalPages - 4 + i;
                            } else {
                                page = currentPage - 2 + i;
                            }
                            return (
                                <Button
                                    key={page}
                                    variant={currentPage === page ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => handlePageChange(page)}
                                    className={currentPage === page ? "bg-blue-600 hover:bg-blue-700" : ""}
                                >
                                    {page}
                                </Button>
                            );
                        })}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                        >
                            &gt;
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
}
