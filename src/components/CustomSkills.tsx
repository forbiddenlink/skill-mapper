'use client';

import { useMemo, useRef, useState, type ChangeEvent, type SubmitEvent } from 'react';
import { Download, Plus, Trash2, Upload } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '@/lib/store';
import {
    customSkillSchema,
    makeCustomSkillId,
    MAX_CUSTOM_SKILLS,
    parseCustomSkillsFile,
    toCustomSkillsFile,
    type CustomSkill,
} from '@/lib/custom-skills';
import type { SkillCategory, SkillTier } from '@/lib/skill-data';
import { useToast } from './ui/Toast';

const CATEGORY_OPTIONS: { id: SkillCategory; label: string }[] = [
    { id: 'frontend', label: 'Frontend' },
    { id: 'backend', label: 'Backend' },
    { id: 'devops', label: 'DevOps' },
    { id: 'data', label: 'Data' },
    { id: 'ml', label: 'AI / ML' },
    { id: 'cs', label: 'CS fundamentals' },
];

const TIER_OPTIONS: { id: SkillTier; label: string }[] = [
    { id: 'foundation', label: 'Foundation' },
    { id: 'frontend-2', label: 'Frontend' },
    { id: 'backend-data', label: 'Backend + data' },
    { id: 'ai-engineer', label: 'AI engineer' },
    { id: 'systems', label: 'Systems' },
];

const XP_OPTIONS = [50, 100, 150, 250, 400];

const fieldClass =
    'w-full rounded-[8px] border border-white/12 bg-surface-1 px-3 py-2 text-sm text-foreground placeholder:text-text-muted focus:border-signal focus:outline-none';
const labelClass = 'mb-1 block text-xs font-medium uppercase tracking-wider text-text-muted';

export function CustomSkills() {
    const { nodes, customSkills, addCustomSkill, removeCustomSkill, replaceCustomSkills, selectSkill, closeFeaturesHub } =
        useGameStore(
            useShallow((s) => ({
                nodes: s.nodes,
                customSkills: s.customSkills,
                addCustomSkill: s.addCustomSkill,
                removeCustomSkill: s.removeCustomSkill,
                replaceCustomSkills: s.replaceCustomSkills,
                selectSkill: s.selectSkill,
                closeFeaturesHub: s.closeFeaturesHub,
            }))
        );
    const { toast } = useToast();
    const fileInput = useRef<HTMLInputElement>(null);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState<SkillCategory>('frontend');
    const [tier, setTier] = useState<SkillTier>('foundation');
    const [xpReward, setXpReward] = useState(100);
    const [prerequisites, setPrerequisites] = useState<string[]>([]);
    const [prereqFilter, setPrereqFilter] = useState('');
    const [resourceUrl, setResourceUrl] = useState('');
    const [error, setError] = useState<string | null>(null);

    const titleById = useMemo(() => new Map(nodes.map((n) => [n.id, n.data.title])), [nodes]);
    const prereqChoices = useMemo(() => {
        const q = prereqFilter.trim().toLowerCase();
        return nodes
            .filter((n) => !q || n.data.title.toLowerCase().includes(q))
            .sort((a, b) => a.data.title.localeCompare(b.data.title));
    }, [nodes, prereqFilter]);

    const atLimit = customSkills.length >= MAX_CUSTOM_SKILLS;

    const togglePrereq = (id: string) => {
        setPrerequisites((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
    };

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        const id = makeCustomSkillId(title, new Set(nodes.map((n) => n.id)));
        const trimmedUrl = resourceUrl.trim();
        const parsed = customSkillSchema.safeParse({
            id,
            title,
            description,
            category,
            tier,
            prerequisites,
            xpReward,
            resources: trimmedUrl ? [{ label: 'Resource', url: trimmedUrl, type: 'article' }] : [],
        });
        if (!parsed.success) {
            const issue = parsed.error.issues[0];
            const field = issue?.path[0] === 'resources' ? 'Resource link' : String(issue?.path[0] ?? 'Skill');
            setError(`${field}: ${issue?.message ?? 'invalid value'}`);
            return;
        }
        const result = addCustomSkill(parsed.data);
        if (!result.ok) {
            setError(result.error);
            return;
        }
        toast.success(`Added "${parsed.data.title}" to your tree`);
        setTitle('');
        setDescription('');
        setPrerequisites([]);
        setPrereqFilter('');
        setResourceUrl('');
    };

    const handleRemove = (skill: CustomSkill) => {
        const result = removeCustomSkill(skill.id);
        if (result.ok) toast.success(`Removed "${skill.title}"`);
        else toast.error(result.error);
    };

    const handleShow = (id: string) => {
        closeFeaturesHub();
        selectSkill(id);
    };

    const handleExport = () => {
        const blob = new Blob([JSON.stringify(toCustomSkillsFile(customSkills), null, 2)], {
            type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'skill-mapper-custom-skills.json';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImport = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        if (file.size > 512 * 1024) {
            toast.error('That file is too large to be a custom skills file.');
            return;
        }
        let json: unknown;
        try {
            json = JSON.parse(await file.text());
        } catch {
            toast.error('That file is not valid JSON.');
            return;
        }
        const parsed = parseCustomSkillsFile(json);
        if (!parsed.ok) {
            toast.error(parsed.error);
            return;
        }
        const result = replaceCustomSkills(parsed.skills);
        if (result.ok) toast.success(`Imported ${parsed.skills.length} custom skills`);
        else toast.error(result.error);
    };

    return (
        <div className="space-y-6">
            <div className="text-center">
                <h2 className="font-display mb-2 text-3xl font-semibold text-foreground">My Skills</h2>
                <p className="text-text-muted">Add skills the atlas is missing and link them to what you already know.</p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <form onSubmit={handleSubmit} className="panel-base space-y-4 p-5" noValidate>
                    <div>
                        <label htmlFor="custom-title" className={labelClass}>Skill name</label>
                        <input
                            id="custom-title"
                            className={fieldClass}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            maxLength={60}
                            required
                            placeholder="e.g. WebGPU basics"
                        />
                    </div>
                    <div>
                        <label htmlFor="custom-description" className={labelClass}>What it covers</label>
                        <textarea
                            id="custom-description"
                            className={`${fieldClass} min-h-20`}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            maxLength={280}
                        />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                            <label htmlFor="custom-category" className={labelClass}>Track</label>
                            <select
                                id="custom-category"
                                className={fieldClass}
                                value={category}
                                onChange={(e) => setCategory(e.target.value as SkillCategory)}
                            >
                                {CATEGORY_OPTIONS.map((o) => (
                                    <option key={o.id} value={o.id}>{o.label}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="custom-tier" className={labelClass}>Tier</label>
                            <select
                                id="custom-tier"
                                className={fieldClass}
                                value={tier}
                                onChange={(e) => setTier(e.target.value as SkillTier)}
                            >
                                {TIER_OPTIONS.map((o) => (
                                    <option key={o.id} value={o.id}>{o.label}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="custom-xp" className={labelClass}>XP</label>
                            <select
                                id="custom-xp"
                                className={fieldClass}
                                value={xpReward}
                                onChange={(e) => setXpReward(Number(e.target.value))}
                            >
                                {XP_OPTIONS.map((xp) => (
                                    <option key={xp} value={xp}>{xp}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <fieldset>
                        <legend className={labelClass}>
                            Requires {prerequisites.length > 0 && `(${prerequisites.length})`}
                        </legend>
                        <input
                            aria-label="Filter skills"
                            className={`${fieldClass} mb-2`}
                            value={prereqFilter}
                            onChange={(e) => setPrereqFilter(e.target.value)}
                            placeholder="Filter skills"
                        />
                        <div className="max-h-44 space-y-0.5 overflow-y-auto rounded-[8px] border border-white/12 bg-surface-1 p-1">
                            {prereqChoices.map((n) => (
                                <label
                                    key={n.id}
                                    className="flex cursor-pointer items-center gap-2 rounded-[6px] px-2 py-1.5 text-sm text-foreground hover:bg-surface-2"
                                >
                                    <input
                                        type="checkbox"
                                        checked={prerequisites.includes(n.id)}
                                        onChange={() => togglePrereq(n.id)}
                                        disabled={!prerequisites.includes(n.id) && prerequisites.length >= 8}
                                    />
                                    {n.data.title}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                    <div>
                        <label htmlFor="custom-resource" className={labelClass}>Learning link (optional)</label>
                        <input
                            id="custom-resource"
                            type="url"
                            className={fieldClass}
                            value={resourceUrl}
                            onChange={(e) => setResourceUrl(e.target.value)}
                            placeholder="https://"
                        />
                    </div>
                    {error && (
                        <p role="alert" className="text-sm text-decay">{error}</p>
                    )}
                    <button type="submit" className="btn-primary inline-flex items-center gap-2" disabled={atLimit}>
                        <Plus size={16} aria-hidden="true" />
                        {atLimit ? `Limit of ${MAX_CUSTOM_SKILLS} reached` : 'Add to tree'}
                    </button>
                </form>

                <section className="panel-base flex flex-col p-5" aria-labelledby="custom-list-title">
                    <div className="mb-3 flex items-center justify-between gap-2">
                        <h3 id="custom-list-title" className="font-display text-lg font-semibold text-foreground">
                            Your skills <span className="font-mono text-sm text-text-muted">{customSkills.length}</span>
                        </h3>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                className="btn-ghost inline-flex items-center gap-1.5 text-sm"
                                onClick={handleExport}
                                disabled={customSkills.length === 0}
                            >
                                <Download size={14} aria-hidden="true" /> Export
                            </button>
                            <button
                                type="button"
                                className="btn-ghost inline-flex items-center gap-1.5 text-sm"
                                onClick={() => fileInput.current?.click()}
                            >
                                <Upload size={14} aria-hidden="true" /> Import
                            </button>
                            <input
                                ref={fileInput}
                                type="file"
                                accept="application/json,.json"
                                className="hidden"
                                aria-label="Import custom skills file"
                                onChange={handleImport}
                            />
                        </div>
                    </div>
                    {customSkills.length === 0 ? (
                        <p className="text-sm text-text-muted">
                            Skills you add appear here and on the canvas. Import replaces this list with the file&apos;s skills.
                        </p>
                    ) : (
                        <ul className="space-y-2">
                            {customSkills.map((skill) => (
                                <li
                                    key={skill.id}
                                    className="flex items-start justify-between gap-3 rounded-[8px] border border-white/12 bg-surface-1 px-3 py-2"
                                >
                                    <button type="button" className="min-w-0 text-left" onClick={() => handleShow(skill.id)}>
                                        <div className="truncate text-sm font-semibold text-foreground">{skill.title}</div>
                                        <div className="truncate text-xs text-text-muted">
                                            {skill.prerequisites.length > 0
                                                ? `Requires ${skill.prerequisites.map((p) => titleById.get(p) ?? p).join(', ')}`
                                                : 'No prerequisites'}
                                        </div>
                                    </button>
                                    <button
                                        type="button"
                                        className="icon-btn grid h-8 w-8 shrink-0 place-items-center"
                                        onClick={() => handleRemove(skill)}
                                        aria-label={`Remove ${skill.title}`}
                                    >
                                        <Trash2 size={14} aria-hidden="true" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </div>
    );
}
