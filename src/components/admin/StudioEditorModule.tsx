import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  Copy,
  Eye,
  EyeOff,
  History,
  Lock,
  Monitor,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
  Unlock,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  Lang,
  LocalizedText,
  RiceProduct,
  StudioGlobalBlock,
  StudioPage,
  StudioRevision,
  StudioSectionConfig,
  StudioThemeSettings,
} from '../../types';
import { SECTION_REGISTRY } from '../../utils/studioRegistry';
import { canCmsRolePublish, CmsPermissionRole, sanitizeCmsText } from '../../utils/studioSecurity';
import { StudioSectionRenderer } from '../StudioSectionRenderer';
import { CmsImagePicker } from '../CmsImagePicker';

interface StudioEditorModuleProps {
  lang: Lang;
  pages: StudioPage[];
  revisions: StudioRevision[];
  globalBlocks: StudioGlobalBlock[];
  products: RiceProduct[];
  theme: StudioThemeSettings;
  userRole: CmsPermissionRole;
  onSaveDraft: (page: StudioPage) => void;
  onPublishPage: (page: StudioPage, changeNote: string) => { ok: boolean; error?: string };
  onRollbackRevision: (pageId: string, revision: StudioRevision) => void;
  onSaveGlobalBlock: (block: StudioGlobalBlock) => void;
}

export function StudioEditorModule({
  lang,
  pages,
  revisions,
  globalBlocks,
  products,
  theme,
  userRole,
  onSaveDraft,
  onPublishPage,
  onRollbackRevision,
  onSaveGlobalBlock,
}: StudioEditorModuleProps) {
  const [selectedPageId, setSelectedPageId] = useState(pages[0]?.id ?? 'page-home');
  const currentPage = pages.find((p) => p.id === selectedPageId) ?? pages[0];

  const [draftSections, setDraftSections] = useState<StudioSectionConfig[]>(
    currentPage?.sections ?? []
  );
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    currentPage?.sections[0]?.id ?? null
  );
  const [undoStack, setUndoStack] = useState<StudioSectionConfig[][]>([]);
  const [redoStack, setRedoStack] = useState<StudioSectionConfig[][]>([]);

  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewLang, setPreviewLang] = useState<Lang>(lang);
  const [inspectorTab, setInspectorTab] = useState<'content' | 'design' | 'layout' | 'responsive'>(
    'content'
  );
  const [addSectionOpen, setAddSectionOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [scheduledAt, setScheduledAt] = useState(currentPage?.scheduledPublishAt ?? '');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [unsaved, setUnsaved] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!currentPage) return;
    setDraftSections(currentPage.sections);
    setSelectedSectionId(currentPage.sections[0]?.id ?? null);
    setUndoStack([]);
    setRedoStack([]);
    setScheduledAt(currentPage.scheduledPublishAt ?? '');
    setUnsaved(false);
  }, [currentPage?.id]);

  // Debounced autosave
  useEffect(() => {
    if (!unsaved || !currentPage) return;
    const timer = window.setTimeout(() => {
      onSaveDraft({
        ...currentPage,
        sections: draftSections,
        scheduledPublishAt: scheduledAt || undefined,
        updatedAt: new Date().toISOString(),
      });
      setUnsaved(false);
      setStatusNotice('Autosaved draft');
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [unsaved, draftSections, scheduledAt, currentPage, onSaveDraft]);

  if (!currentPage) return null;

  const commitSections = (next: StudioSectionConfig[]) => {
    setUndoStack((prev) => [...prev.slice(-19), draftSections]);
    setRedoStack([]);
    setDraftSections(next);
    setUnsaved(true);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, draftSections]);
    setUndoStack((u) => u.slice(0, -1));
    setDraftSections(prev);
    setUnsaved(true);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, draftSections]);
    setRedoStack((r) => r.slice(0, -1));
    setDraftSections(next);
    setUnsaved(true);
  };

  const moveSection = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= draftSections.length || fromIdx === toIdx) return;
    const copy = [...draftSections];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    commitSections(copy);
  };

  const selectedSection = draftSections.find((s) => s.id === selectedSectionId) ?? null;

  const updateSelectedSection = (patch: Partial<StudioSectionConfig>) => {
    if (!selectedSection) return;
    commitSections(
      draftSections.map((s) => (s.id === selectedSection.id ? { ...s, ...patch } : s))
    );
  };

  const handlePublish = () => {
    setStatusNotice(null);
    const updatedPage: StudioPage = {
      ...currentPage,
      sections: draftSections,
      scheduledPublishAt: scheduledAt || undefined,
      updatedAt: new Date().toISOString(),
    };
    const res = onPublishPage(updatedPage, `Published ${draftSections.length} sections`);
    if (!res.ok) {
      setStatusNotice(res.error ?? 'Publish blocked.');
    } else {
      setUnsaved(false);
      setStatusNotice('Published live to storefront.');
    }
  };

  const pageRevisions = revisions.filter((r) => r.pageId === currentPage.id);

  return (
    <div className="space-y-3">
      {/* Studio Top Toolbar */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={currentPage.id}
            onChange={(e) => setSelectedPageId(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] font-semibold"
          >
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.slug})
              </option>
            ))}
          </select>

          <span
            className={`px-2 py-0.5 rounded font-medium ${
              currentPage.status === 'published'
                ? 'bg-[#E6F4EA] text-[#188038]'
                : 'bg-amber-50 text-amber-800'
            }`}
          >
            {currentPage.status} · v{currentPage.version}
          </span>

          {unsaved && <span className="text-[11px] text-[#F9AB00]">Unsaved…</span>}
          {statusNotice && <span className="text-[11px] text-[var(--adm-primary)]">{statusNotice}</span>}
        </div>

        {/* Center Device & Lang Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={undoStack.length === 0}
            onClick={handleUndo}
            title="Undo"
            className="p-1.5 rounded border border-[var(--adm-border)] disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={redoStack.length === 0}
            onClick={handleRedo}
            title="Redo"
            className="p-1.5 rounded border border-[var(--adm-border)] disabled:opacity-40 cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          <div className="inline-flex rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] p-0.5">
            {(
              [
                { id: 'desktop', icon: Monitor },
                { id: 'tablet', icon: Tablet },
                { id: 'mobile', icon: Smartphone },
              ] as const
            ).map((d) => {
              const Icon = d.icon;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setPreviewDevice(d.id)}
                  className={`p-1.5 rounded cursor-pointer ${
                    previewDevice === d.id
                      ? 'bg-[var(--adm-surface)] text-[var(--adm-primary)] shadow-xs'
                      : 'text-[var(--adm-text-muted)]'
                  }`}
                  title={`${d.id} preview`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setPreviewLang((l) => (l === 'en' ? 'bn' : 'en'))}
            className="px-2 py-1 rounded border border-[var(--adm-border)] font-semibold cursor-pointer"
          >
            {previewLang === 'en' ? 'EN' : 'বাংলা'}
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[var(--adm-border)] cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            <span>Revisions ({pageRevisions.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSaveDraft({
                ...currentPage,
                sections: draftSections,
                scheduledPublishAt: scheduledAt || undefined,
                updatedAt: new Date().toISOString(),
              });
              setUnsaved(false);
              setStatusNotice('Draft saved.');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] font-medium cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={!canCmsRolePublish(userRole)}
            onClick={handlePublish}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[var(--adm-primary)] hover:bg-[var(--adm-primary-hover)] text-white font-semibold disabled:opacity-50 cursor-pointer"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Publish</span>
          </button>
        </div>
      </div>

      {/* Three-Panel Visual Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)_280px] gap-3 items-start">
        {/* LEFT PANEL: Page Structure */}
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[var(--adm-text)]">Page Sections</span>
            <button
              type="button"
              onClick={() => setAddSectionOpen(true)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] font-semibold cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add</span>
            </button>
          </div>

          <div className="space-y-1 max-h-[520px] overflow-y-auto">
            {draftSections.map((sec, idx) => {
              const isSel = sec.id === selectedSectionId;
              return (
                <div
                  key={sec.id}
                  draggable={!sec.locked}
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null) moveSection(dragIdx, idx);
                    setDragIdx(null);
                  }}
                  onClick={() => setSelectedSectionId(sec.id)}
                  className={`p-2 rounded-lg border flex items-center justify-between gap-1 cursor-pointer ${
                    isSel
                      ? 'border-[var(--adm-primary)] bg-[var(--adm-primary-soft)]'
                      : 'border-[var(--adm-border)] bg-[var(--adm-surface-alt)]'
                  }`}
                >
                  <span className="font-medium truncate">{sec.name}</span>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveSection(idx, idx - 1);
                      }}
                      className="p-0.5 hover:text-[var(--adm-primary)] cursor-pointer"
                      title="Move up"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveSection(idx, idx + 1);
                      }}
                      className="p-0.5 hover:text-[var(--adm-primary)] cursor-pointer"
                      title="Move down"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const clone = JSON.parse(JSON.stringify(sec)) as StudioSectionConfig;
                        clone.id = `sec-${Date.now()}`;
                        clone.name = `${sec.name} Copy`;
                        const next = [...draftSections];
                        next.splice(idx + 1, 0, clone);
                        commitSections(next);
                      }}
                      className="p-0.5 hover:text-[var(--adm-primary)] cursor-pointer"
                      title="Duplicate"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={sec.locked}
                      onClick={(e) => {
                        e.stopPropagation();
                        commitSections(draftSections.filter((x) => x.id !== sec.id));
                      }}
                      className="p-0.5 text-[#D93025] disabled:opacity-30 cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CENTER PANEL: Live Responsive Storefront Preview */}
        <div className="bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] rounded-lg p-3 overflow-x-auto">
          <div
            className={`mx-auto bg-white border border-[var(--adm-border)] rounded-lg overflow-hidden shadow-xs transition-all ${
              previewDevice === 'mobile'
                ? 'max-w-[375px]'
                : previewDevice === 'tablet'
                ? 'max-w-[768px]'
                : 'w-full'
            }`}
          >
            <StudioSectionRenderer
              lang={previewLang}
              sections={draftSections}
              products={products}
              theme={theme}
              previewDevice={previewDevice}
              selectedSectionId={selectedSectionId}
              onSelectSection={setSelectedSectionId}
            />
          </div>
        </div>

        {/* RIGHT PANEL: Properties Inspector */}
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3 space-y-3 text-xs">
          {!selectedSection ? (
            <p className="text-[var(--adm-text-muted)] py-6 text-center">
              Select a section in the preview or left panel to edit.
            </p>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--adm-border)]">
                <input
                  type="text"
                  value={selectedSection.name}
                  onChange={(e) => updateSelectedSection({ name: sanitizeCmsText(e.target.value) })}
                  className="font-semibold bg-transparent border-b border-transparent focus:border-[var(--adm-primary)] focus:outline-none min-w-0 flex-1"
                />
                <button
                  type="button"
                  onClick={() => updateSelectedSection({ locked: !selectedSection.locked })}
                  title={selectedSection.locked ? 'Unlock' : 'Lock'}
                  className="p-1 rounded border border-[var(--adm-border)] cursor-pointer"
                >
                  {selectedSection.locked ? (
                    <Lock className="w-3.5 h-3.5 text-[#F9AB00]" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1 bg-[var(--adm-surface-alt)] p-0.5 rounded-lg">
                {(['content', 'design', 'layout', 'responsive'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setInspectorTab(t)}
                    className={`py-1 rounded text-[11px] font-medium capitalize cursor-pointer ${
                      inspectorTab === t
                        ? 'bg-[var(--adm-surface)] text-[var(--adm-primary)] shadow-xs'
                        : 'text-[var(--adm-text-muted)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {inspectorTab === 'content' && (
                <div className="space-y-3">
                  {Object.entries(selectedSection.content).map(([key, val]) => {
                    if (key === 'image' && typeof val === 'string') {
                      return (
                        <CmsImagePicker
                          key={key}
                          lang={lang}
                          label="Section Image"
                          value={val}
                          onChange={(nextUrl) =>
                            updateSelectedSection({
                              content: { ...selectedSection.content, [key]: nextUrl },
                            })
                          }
                        />
                      );
                    }
                    if (val && typeof val === 'object' && 'en' in val && 'bn' in val) {
                      const loc = val as LocalizedText;
                      return (
                        <div key={key} className="space-y-1.5">
                          <label className="block text-[11px] font-medium text-[var(--adm-text-muted)] capitalize">
                            {key}
                          </label>
                          <input
                            type="text"
                            value={loc.en}
                            onChange={(e) =>
                              updateSelectedSection({
                                content: {
                                  ...selectedSection.content,
                                  [key]: { ...loc, en: sanitizeCmsText(e.target.value) },
                                },
                              })
                            }
                            placeholder="English"
                            className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                          />
                          <input
                            type="text"
                            value={loc.bn}
                            onChange={(e) =>
                              updateSelectedSection({
                                content: {
                                  ...selectedSection.content,
                                  [key]: { ...loc, bn: sanitizeCmsText(e.target.value) },
                                },
                              })
                            }
                            placeholder="বাংলা"
                            className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                          />
                        </div>
                      );
                    }
                    if (typeof val === 'number') {
                      return (
                        <div key={key}>
                          <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1 capitalize">
                            {key}
                          </label>
                          <input
                            type="number"
                            value={val}
                            onChange={(e) =>
                              updateSelectedSection({
                                content: {
                                  ...selectedSection.content,
                                  [key]: Math.max(1, Number(e.target.value) || 1),
                                },
                              })
                            }
                            className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                          />
                        </div>
                      );
                    }
                    return null;
                  })}

                  <button
                    type="button"
                    onClick={() =>
                      onSaveGlobalBlock({
                        id: `blk-${Date.now().toString().slice(-5)}`,
                        name: selectedSection.name,
                        section: JSON.parse(JSON.stringify(selectedSection)) as StudioSectionConfig,
                        updatedAt: new Date().toISOString(),
                      })
                    }
                    className="w-full py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] hover:border-[var(--adm-primary)] flex items-center justify-center gap-1.5 font-medium cursor-pointer"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5 text-[var(--adm-primary)]" />
                    <span>Save as Reusable Block</span>
                  </button>
                </div>
              )}

              {inspectorTab === 'design' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">
                      Background Token
                    </label>
                    <select
                      value={selectedSection.design.bgToken}
                      onChange={(e) =>
                        updateSelectedSection({
                          design: {
                            ...selectedSection.design,
                            bgToken: e.target.value as StudioSectionConfig['design']['bgToken'],
                          },
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                    >
                      <option value="surface">Surface White</option>
                      <option value="canvas">Soft Green Canvas</option>
                      <option value="soft_green">Light Green Tint</option>
                      <option value="deep_green">Deep Brand Green</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">
                      Text Color
                    </label>
                    <select
                      value={selectedSection.design.textToken}
                      onChange={(e) =>
                        updateSelectedSection({
                          design: {
                            ...selectedSection.design,
                            textToken: e.target.value as StudioSectionConfig['design']['textToken'],
                          },
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                    >
                      <option value="ink">Dark Ink</option>
                      <option value="white">White</option>
                    </select>
                  </div>
                </div>
              )}

              {inspectorTab === 'layout' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">
                      Container Width
                    </label>
                    <select
                      value={selectedSection.layout.container}
                      onChange={(e) =>
                        updateSelectedSection({
                          layout: {
                            ...selectedSection.layout,
                            container: e.target.value as 'contained' | 'full',
                          },
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                    >
                      <option value="contained">Contained (1200px)</option>
                      <option value="full">Full Width</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">
                      Vertical Padding
                    </label>
                    <select
                      value={selectedSection.layout.paddingY}
                      onChange={(e) =>
                        updateSelectedSection({
                          layout: {
                            ...selectedSection.layout,
                            paddingY: e.target.value as 'sm' | 'md' | 'lg',
                          },
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                    >
                      <option value="sm">Compact</option>
                      <option value="md">Standard</option>
                      <option value="lg">Spacious</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">
                      Scheduled Publish (Asia/Dhaka)
                    </label>
                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => {
                        setScheduledAt(e.target.value);
                        setUnsaved(true);
                      }}
                      className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                    />
                  </div>
                </div>
              )}

              {inspectorTab === 'responsive' && (
                <div className="space-y-2">
                  {(['desktop', 'tablet', 'mobile'] as const).map((dev) => {
                    const shown = selectedSection.visible[dev];
                    return (
                      <button
                        key={dev}
                        type="button"
                        onClick={() =>
                          updateSelectedSection({
                            visible: { ...selectedSection.visible, [dev]: !shown },
                          })
                        }
                        className="w-full px-3 py-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] flex items-center justify-between capitalize cursor-pointer"
                      >
                        <span>Visible on {dev}</span>
                        {shown ? (
                          <Eye className="w-3.5 h-3.5 text-[var(--adm-primary)]" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-[var(--adm-text-muted)]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Add Section Modal */}
      {addSectionOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50"
          onClick={() => setAddSectionOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Add Section or Reusable Block</h3>
              <button type="button" onClick={() => setAddSectionOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto">
              {SECTION_REGISTRY.map((meta) => (
                <button
                  key={meta.type}
                  type="button"
                  onClick={() => {
                    const sec = meta.defaultSection();
                    commitSections([...draftSections, sec]);
                    setSelectedSectionId(sec.id);
                    setAddSectionOpen(false);
                  }}
                  className="p-2.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] hover:border-[var(--adm-primary)] text-left cursor-pointer"
                >
                  <p className="font-semibold">{lang === 'en' ? meta.labelEn : meta.labelBn}</p>
                  <p className="text-[10px] text-[var(--adm-text-muted)] uppercase">{meta.category}</p>
                </button>
              ))}
              {globalBlocks.map((blk) => (
                <button
                  key={blk.id}
                  type="button"
                  onClick={() => {
                    const sec = JSON.parse(JSON.stringify(blk.section)) as StudioSectionConfig;
                    sec.id = `sec-${Date.now()}`;
                    sec.globalBlockId = blk.id;
                    commitSections([...draftSections, sec]);
                    setSelectedSectionId(sec.id);
                    setAddSectionOpen(false);
                  }}
                  className="p-2.5 rounded-lg border border-[var(--adm-primary)]/40 bg-[var(--adm-primary-soft)] text-left cursor-pointer"
                >
                  <p className="font-semibold">{blk.name}</p>
                  <p className="text-[10px] text-[var(--adm-primary)] uppercase">Global Block</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Revision History & Rollback Modal */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50"
          onClick={() => setHistoryOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Revision History · {currentPage.name}</h3>
              <button type="button" onClick={() => setHistoryOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            {pageRevisions.length === 0 ? (
              <p className="text-[var(--adm-text-muted)] py-4">
                No published revisions recorded yet. Click Publish to create v{currentPage.version + 1}.
              </p>
            ) : (
              <div className="divide-y divide-[var(--adm-border)] max-h-72 overflow-y-auto">
                {pageRevisions.map((rev) => (
                  <div key={rev.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        v{rev.version} · {rev.changeNote}
                      </p>
                      <p className="text-[11px] text-[var(--adm-text-muted)]">
                        {rev.author} · {new Date(rev.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onRollbackRevision(currentPage.id, rev);
                        setDraftSections(rev.snapshotSections);
                        setHistoryOpen(false);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--adm-border)] hover:border-[var(--adm-primary)] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Rollback</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
