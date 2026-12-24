import { useState } from 'react';
import { ExternalLink, Loader2, Newspaper, Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Announcement,
    AnnouncementPayload,
    useCreateAnnouncementMutation,
    useDeleteAnnouncementMutation,
    useGetAnnouncementsForManagementQuery,
    useUpdateAnnouncementMutation
} from '@/store/services/api';

type AnnouncementForm = {
    title: string;
    summary: string;
    source: string;
    url: string;
    publishedAt: string;
    isPublished: boolean;
};

const emptyForm: AnnouncementForm = {
    title: '',
    summary: '',
    source: '',
    url: '',
    publishedAt: '',
    isPublished: false
};

function toLocalDateTime(value?: string) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function toPayload(form: AnnouncementForm): AnnouncementPayload {
    return {
        ...form,
        source: form.source.trim() || null,
        publishedAt: new Date(form.publishedAt).toISOString(),
        isPublished: form.isPublished
    };
}

export function AnnouncementsManagement() {
    const { data: announcements = [], isLoading, isError } = useGetAnnouncementsForManagementQuery();
    const [createAnnouncement, { isLoading: isCreating }] = useCreateAnnouncementMutation();
    const [updateAnnouncement, { isLoading: isUpdating }] = useUpdateAnnouncementMutation();
    const [deleteAnnouncement] = useDeleteAnnouncementMutation();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<Announcement | null>(null);
    const [form, setForm] = useState<AnnouncementForm>(emptyForm);
    const saving = isCreating || isUpdating;

    const startCreate = () => {
        setEditing(null);
        setForm({ ...emptyForm, publishedAt: toLocalDateTime(new Date().toISOString()) });
        setDialogOpen(true);
    };

    const startEdit = (announcement: Announcement) => {
        setEditing(announcement);
        setForm({
            title: announcement.title,
            summary: announcement.summary,
            source: announcement.source || '',
            url: announcement.url,
            publishedAt: toLocalDateTime(announcement.publishedAt),
            isPublished: announcement.isPublished
        });
        setDialogOpen(true);
    };

    const save = async () => {
        if (!form.title.trim() || !form.summary.trim() || !form.url.trim() || !form.publishedAt) {
            toast.error('Enter a title, highlight, link, and publication date');
            return;
        }

        try {
            const payload = toPayload(form);
            if (editing) {
                await updateAnnouncement({ id: editing.id, data: payload }).unwrap();
                toast.success('Announcement updated');
            } else {
                await createAnnouncement(payload).unwrap();
                toast.success('Announcement created');
            }
            setDialogOpen(false);
        } catch (error: any) {
            toast.error(error?.data?.message || 'Could not save announcement');
        }
    };

    const remove = async (announcement: Announcement) => {
        if (!window.confirm(`Delete "${announcement.title}"?`)) return;
        try {
            await deleteAnnouncement(announcement.id).unwrap();
            toast.success('Announcement deleted');
        } catch (error: any) {
            toast.error(error?.data?.message || 'Could not delete announcement');
        }
    };

    if (isLoading) {
        return <div className="flex h-96 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
    }

    return (
        <div className="mx-auto max-w-6xl space-y-6 pb-12">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">Media Announcements</h2>
                    <p className="mt-1 text-sm text-gray-500">Manage the latest media announcements shown on the public portal.</p>
                </div>
                <Button onClick={startCreate} className="gap-2 bg-[#009b4d] font-bold hover:bg-[#007a3d]">
                    <Plus className="h-4 w-4" /> Add announcement
                </Button>
            </div>

            {isError && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    Announcements could not be loaded. Please refresh and try again.
                </p>
            )}

            {announcements.length === 0 && !isError ? (
                <Card>
                    <CardContent className="flex flex-col items-center py-16 text-center">
                        <Newspaper className="mb-3 h-10 w-10 text-gray-300" />
                        <h3 className="font-semibold text-gray-900">No announcements yet</h3>
                        <p className="mt-1 text-sm text-gray-500">Add an announcement to share it on the public portal.</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4">
                    {announcements.map((announcement) => (
                        <Card key={announcement.id}>
                            <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
                                <div className="min-w-0">
                                    <div className="mb-2 flex flex-wrap items-center gap-2">
                                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${announcement.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                            {announcement.isPublished ? 'Published' : 'Draft'}
                                        </span>
                                        <span className="text-xs text-gray-500">
                                            {new Date(announcement.publishedAt).toLocaleString()}
                                        </span>
                                        {announcement.source && <span className="text-xs text-gray-500">· {announcement.source}</span>}
                                    </div>
                                    <CardTitle className="text-lg">{announcement.title}</CardTitle>
                                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-600">{announcement.summary}</p>
                                </div>
                                <div className="flex shrink-0 gap-2">
                                    <Button variant="outline" size="icon" aria-label="Edit announcement" onClick={() => startEdit(announcement)}>
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button variant="outline" size="icon" aria-label="Delete announcement" onClick={() => remove(announcement)}>
                                        <Trash2 className="h-4 w-4 text-red-600" />
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="-mt-2">
                                <a href={announcement.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-blue-700 hover:underline">
                                    Preview destination <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Edit announcement' : 'Add announcement'}</DialogTitle>
                        <DialogDescription>Enter the highlight and destination link. Published announcements appear newest first.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="space-y-2">
                            <Label htmlFor="announcement-title">Title</Label>
                            <Input id="announcement-title" maxLength={255} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="announcement-summary">Highlight / excerpt</Label>
                            <Textarea id="announcement-summary" maxLength={5000} rows={5} value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="announcement-source">Source (optional)</Label>
                            <Input id="announcement-source" maxLength={160} placeholder="African Union (@_AfricanUnion) on X" value={form.source} onChange={(event) => setForm({ ...form, source: event.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="announcement-url">Announcement link</Label>
                            <Input id="announcement-url" type="url" maxLength={2048} placeholder="https://…" value={form.url} onChange={(event) => setForm({ ...form, url: event.target.value })} />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="announcement-date">Publication date and time</Label>
                                <Input id="announcement-date" type="datetime-local" value={form.publishedAt} onChange={(event) => setForm({ ...form, publishedAt: event.target.value })} />
                            </div>
                            <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-gray-700">
                                <input type="checkbox" checked={form.isPublished} onChange={(event) => setForm({ ...form, isPublished: event.target.checked })} />
                                Publish on the public portal
                            </label>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                        <Button onClick={save} disabled={saving} className="bg-[#009b4d] hover:bg-[#007a3d]">
                            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {editing ? 'Save changes' : 'Create announcement'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
