import { useResumeStore } from "@/store/useResumeStore";
import { cn } from "@/lib/utils";
import Field from "../Field";
import { useTranslations } from "@/i18n/compat/client";

const SelfEvaluationPanel = () => {
    const selfEvaluationContent = useResumeStore(
        (state) => state.activeResume?.selfEvaluationContent ?? ""
    );
    const updateSelfEvaluationContent = useResumeStore(
        (state) => state.updateSelfEvaluationContent
    );
    const t = useTranslations("workbench.selfEvaluation");
    const handleChange = (value: string) => {
        updateSelfEvaluationContent(value);
    };

    return (
        <div
            className={cn(
                "rounded-lg border p-4",
                "bg-card",
                "border-border"
            )}
        >
            <Field
                value={selfEvaluationContent}
                onChange={handleChange}
                type="editor"
                placeholder={t("placeholder")}
            />
        </div>
    );
};

export default SelfEvaluationPanel;
