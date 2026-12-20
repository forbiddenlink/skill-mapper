'use client';

import { motion, AnimatePresence } from 'motion/react';
import { useState, type FormEvent } from 'react';
import { X, Trophy, AlertTriangle, Cpu } from 'lucide-react';
import type { SkillFeedbackResponse } from '@/lib/groq';
import { useGameStore } from '@/lib/store';
import { useGameSounds } from '@/hooks/use-game-sounds';
import { useDialogA11y } from '@/hooks/use-dialog-a11y';

const MIN_EXPLANATION_LENGTH = 20;
const MAX_EXPLANATION_LENGTH = 2000;

type ChallengeStatus = 'playing' | 'explain' | 'success' | 'failed';

/** Null means the grader could not be reached; the quiz result then stands alone. */
async function gradeExplanation(skillId: string, userAnswer: string): Promise<SkillFeedbackResponse | null> {
    try {
        const res = await fetch('/api/ai/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ skillId, userAnswer }),
        });
        if (!res.ok) return null;
        return (await res.json()) as SkillFeedbackResponse;
    } catch {
        return null;
    }
}

export default function ChallengeModal({
    skillId,
    onClose,
    onSuccess
}: {
    skillId: string;
    onClose: () => void;
    onSuccess: () => void;
}) {
    const nodes = useGameStore((state) => state.nodes);
    const skill = nodes.find((n) => n.id === skillId);
    const { playClick, playMastery, playError } = useGameSounds();
    const dialogRef = useDialogA11y<HTMLDivElement>(true, onClose);

    const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
    const [status, setStatus] = useState<ChallengeStatus>('playing');
    const [explanation, setExplanation] = useState('');
    const [grading, setGrading] = useState(false);
    const [review, setReview] = useState<SkillFeedbackResponse | null>(null);
    const [graderOffline, setGraderOffline] = useState(false);

    if (!skill || !skill.data.quiz) return null;

    const quiz = skill.data.quiz;
    const currentQ = quiz[currentQuestionIdx];

    if (!currentQ) return null;

    const handleAnswer = (index: number) => {
        if (index === currentQ.correctIndex) {
            playClick();
            if (currentQuestionIdx < quiz.length - 1) {
                setCurrentQuestionIdx(prev => prev + 1);
            } else {
                setStatus('explain');
            }
        } else {
            setStatus('failed');
            playError();
        }
    };

    const finish = () => {
        onSuccess();
        onClose();
    };

    const handleExplain = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const answer = explanation.trim();
        if (answer.length < MIN_EXPLANATION_LENGTH || grading) return;

        setGrading(true);
        const result = await gradeExplanation(skillId, answer);
        setGrading(false);

        if (result && !result.isCorrect) {
            setReview(result);
            playError();
            return;
        }
        setReview(result);
        setGraderOffline(result === null);
        setStatus('success');
        playMastery();
    };

    const explanationReady = explanation.trim().length >= MIN_EXPLANATION_LENGTH;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
                <motion.div
                    initial={{ scale: 0.96, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.96, opacity: 0 }}
                    ref={dialogRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="challenge-title"
                    aria-describedby="challenge-description"
                    tabIndex={-1}
                    className="modal-shell relative w-full max-w-lg overflow-hidden p-5 md:p-6"
                >
                    <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-transparent via-signal to-transparent" />

                    <div className="mb-6 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="grid h-10 w-10 place-items-center rounded-[10px] border border-signal/35 bg-signal/10 text-signal">
                                <Cpu size={24} />
                            </div>
                            <div>
                                <h3 id="challenge-title" className="font-display font-semibold tracking-wide text-foreground">
                                    Skill challenge
                                </h3>
                                <p id="challenge-description" className="font-mono text-xs uppercase text-signal">
                                    {skill.data.title}
                                </p>
                            </div>
                        </div>
                        <button type="button" onClick={onClose} className="icon-btn grid place-items-center" title="Close challenge" aria-label="Close challenge">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="mb-8 min-h-52 flex flex-col justify-center">
                        {status === 'playing' && (
                            <motion.div
                                key={currentQuestionIdx}
                                initial={{ x: 20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: -20, opacity: 0 }}
                            >
                                    <div className="mb-2 font-mono text-xs text-text-muted">
                                        Query {currentQuestionIdx + 1} / {quiz.length}
                                    </div>
                                <h4 className="mb-6 text-lg font-medium text-foreground">
                                    {currentQ.question}
                                </h4>
                                <div className="space-y-3">
                                    {currentQ.options.map((opt, idx) => (
                                        <button
                                            type="button"
                                            key={idx}
                                            onClick={() => handleAnswer(idx)}
                                            className="panel-base group relative w-full overflow-hidden rounded-[10px] border border-white/12 p-4 text-left text-sm font-medium text-foreground/90 transition-all hover:border-signal/50 hover:bg-signal/10 hover:text-foreground"
                                        >
                                            <span className="relative z-10 flex items-center gap-3">
                                                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/20 font-mono text-xs group-hover:border-signal group-hover:bg-signal group-hover:text-[oklch(0.16_0.03_185)]">
                                                    {String.fromCharCode(65 + idx)}
                                                </span>
                                                {opt}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {status === 'explain' && (
                            <motion.form
                                initial={{ x: 20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                onSubmit={handleExplain}
                            >
                                <div className="mb-2 font-mono text-xs text-text-muted">
                                    Final step
                                </div>
                                <label htmlFor="challenge-explanation" className="mb-4 block text-lg font-medium text-foreground">
                                    In your own words, what is {skill.data.title} and when would you use it?
                                </label>
                                <textarea
                                    id="challenge-explanation"
                                    value={explanation}
                                    onChange={(event) => setExplanation(event.target.value)}
                                    maxLength={MAX_EXPLANATION_LENGTH}
                                    rows={5}
                                    disabled={grading}
                                    aria-describedby={review ? 'challenge-review' : undefined}
                                    className="panel-base w-full resize-none rounded-[10px] border border-white/12 p-3 text-sm text-foreground focus:border-signal/60 focus:outline-none"
                                />
                                {review && (
                                    <div id="challenge-review" role="status" className="mt-3 rounded-[10px] border border-alert-red/40 bg-alert-red/10 p-3 text-sm text-foreground/90">
                                        <p>{review.feedback}</p>
                                        {review.nextSteps && review.nextSteps.length > 0 && (
                                            <ul className="mt-2 list-disc space-y-1 pl-5 text-text-muted">
                                                {review.nextSteps.map((step) => (
                                                    <li key={step}>{step}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                )}
                                <button
                                    type="submit"
                                    disabled={!explanationReady || grading}
                                    className="btn-primary mt-4 w-full px-6 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {grading ? 'Checking…' : review ? 'Try again' : 'Submit'}
                                </button>
                            </motion.form>
                        )}

                        {status === 'success' && (
                            <div className="text-center py-8">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-mastery bg-mastery/20 text-mastery"
                                >
                                    <Trophy size={40} />
                                </motion.div>
                                <h3 className="font-display mb-2 text-2xl font-bold text-foreground">Mastery verified</h3>
                                <p role="status" className="text-text-muted">
                                    {review?.feedback ??
                                        (graderOffline ? 'Explanation check is offline, so the quiz result stands.' : 'Skill cleared.')}
                                </p>
                                <button type="button" onClick={finish} className="btn-primary mt-6 px-6">
                                    Claim XP
                                </button>
                            </div>
                        )}

                        {status === 'failed' && (
                            <div className="text-center py-8">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-alert-red bg-alert-red/20 text-alert-red"
                                >
                                    <AlertTriangle size={40} />
                                </motion.div>
                                <h3 className="text-2xl font-bold text-white font-display mb-2">ACCESS DENIED</h3>
                                <p className="text-text-muted mb-6">Incorrect response detected.</p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStatus('playing');
                                        setCurrentQuestionIdx(0);
                                        playClick();
                                    }}
                                    className="btn-primary px-6 uppercase tracking-wide"
                                >
                                    Retry Protocol
                                </button>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
