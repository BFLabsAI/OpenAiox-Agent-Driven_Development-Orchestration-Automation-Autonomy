import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { Input } from "./Input";
import { Select, SelectOption } from "./Select";

/**
 * Diagnostic Form component
 * Form for collecting diagnostic information
 * Fields: Nome, WhatsApp, Email, Faturamento, Dor
 */

export interface DiagnosticFormData {
  nome: string;
  whatsapp: string;
  email: string;
  faturamento: string;
  dor: string;
}

export interface FormErrors {
  nome?: string;
  whatsapp?: string;
  email?: string;
  faturamento?: string;
  dor?: string;
}

export interface DiagnosticFormProps extends Omit<React.HTMLAttributes<HTMLFormElement>, 'onSubmit'> {
  /** Form submit handler */
  onSubmit: (data: DiagnosticFormData) => void | Promise<void>;
  /** Form title */
  title?: string;
  /** Form subtitle/description */
  subtitle?: string;
  /** Submit button text */
  submitText?: string;
  /** Loading state */
  loading?: boolean;
  /** Show trust badges */
  showTrustBadges?: boolean;
  /** Custom class for form container */
  formClassName?: string;
}

const faturamentoOptions: SelectOption[] = [
  { value: "ate-50k", label: "Até R$ 50 mil/ mês" },
  { value: "50k-100k", label: "R$ 50 mil - R$ 100 mil/ mês" },
  { value: "100k-500k", label: "R$ 100 mil - R$ 500 mil/ mês" },
  { value: "500k-1m", label: "R$ 500 mil - R$ 1 milhão/ mês" },
  { value: "acima-1m", label: "Acima de R$ 1 milhão/ mês" },
];

const dorOptions: SelectOption[] = [
  { value: "processos-manuais", label: "Processos manuais e repetitivos" },
  { value: "falta-tempo", label: "Falta de tempo para estratégia" },
  { value: "decisoes-intuitivas", label: "Decisões baseadas em intuição" },
  { value: "escalar-negocio", label: "Dificuldade em escalar o negócio" },
  { value: "concorrencia", label: "Perda de espaço para concorrentes" },
  { value: "outros", label: "Outros" },
];

// WhatsApp mask formatting
const formatWhatsApp = (value: string): string => {
  const numbers = value.replace(/\D/g, "");
  if (numbers.length <= 2) return numbers;
  if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
  if (numbers.length <= 11) {
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
  }
  return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
};

// Validation
const validateForm = (data: DiagnosticFormData): FormErrors => {
  const errors: FormErrors = {};

  if (!data.nome.trim()) {
    errors.nome = "Nome e obrigatorio";
  } else if (data.nome.trim().length < 3) {
    errors.nome = "Nome deve ter pelo menos 3 caracteres";
  }

  if (!data.whatsapp.trim()) {
    errors.whatsapp = "WhatsApp e obrigatorio";
  } else if (data.whatsapp.replace(/\D/g, "").length < 10) {
    errors.whatsapp = "Numero de WhatsApp invalido";
  }

  if (!data.email.trim()) {
    errors.email = "E-mail e obrigatorio";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = "E-mail invalido";
  }

  if (!data.faturamento) {
    errors.faturamento = "Selecione uma faixa de faturamento";
  }

  if (!data.dor) {
    errors.dor = "Selecione sua principal dor";
  }

  return errors;
};

const DiagnosticForm = React.forwardRef<HTMLFormElement, DiagnosticFormProps>(
  (
    {
      className,
      formClassName,
      onSubmit,
      title = "Solicite seu Diagnostico Gratuito",
      subtitle = "Preencha o formulario e nossa equipe entrara em contato em ate 24 horas",
      submitText = "Quero meu Diagnostico Gratuito",
      loading = false,
      showTrustBadges = true,
      ...props
    },
    ref
  ) => {
    const [formData, setFormData] = React.useState<DiagnosticFormData>({
      nome: "",
      whatsapp: "",
      email: "",
      faturamento: "",
      dor: "",
    });
    const [errors, setErrors] = React.useState<FormErrors>({});
    const [touched, setTouched] = React.useState<Record<string, boolean>>({});

    const handleChange = (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
      const { name, value } = e.target;
      let processedValue = value;

      // Apply WhatsApp mask
      if (name === "whatsapp") {
        processedValue = formatWhatsApp(value);
      }

      setFormData((prev) => ({ ...prev, [name]: processedValue }));

      // Clear error on change
      if (errors[name as keyof FormErrors]) {
        setErrors((prev) => ({ ...prev, [name]: undefined }));
      }
    };

    const handleBlur = (
      e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
      const { name } = e.target;
      setTouched((prev) => ({ ...prev, [name]: true }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();

      // Mark all fields as touched
      setTouched({
        nome: true,
        whatsapp: true,
        email: true,
        faturamento: true,
        dor: true,
      });

      // Validate
      const validationErrors = validateForm(formData);
      setErrors(validationErrors);

      // If no errors, submit
      if (Object.keys(validationErrors).length === 0) {
        await onSubmit(formData);
      }
    };

    return (
      <div className={cn("w-full", className)}>
        <form
          ref={ref}
          onSubmit={handleSubmit}
          className={cn(
            "bg-white rounded-2xl shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_10px_10px_-5px_rgba(0,0,0,0.04)]",
            "p-6 md:p-8",
            formClassName
          )}
          noValidate
          {...props}
        >
          {/* Form Header */}
          <div className="text-center mb-6">
            <h3 className="text-xl md:text-2xl font-bold text-[#1A1A2E] mb-2">
              {title}
            </h3>
            <p className="text-sm text-[#59596F]">{subtitle}</p>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            {/* Nome */}
            <Input
              label="Nome completo"
              name="nome"
              type="text"
              placeholder="Digite seu nome"
              value={formData.nome}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.nome ? errors.nome : undefined}
              required
            />

            {/* WhatsApp */}
            <Input
              label="WhatsApp"
              name="whatsapp"
              type="tel"
              placeholder="(00) 00000-0000"
              value={formData.whatsapp}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.whatsapp ? errors.whatsapp : undefined}
              helperText="Entraremos em contato por WhatsApp"
              required
            />

            {/* Email */}
            <Input
              label="E-mail"
              name="email"
              type="email"
              placeholder="seu@email.com"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.email ? errors.email : undefined}
              required
            />

            {/* Faturamento */}
            <Select
              label="Faturamento mensal"
              name="faturamento"
              placeholder="Selecione uma faixa"
              options={faturamentoOptions}
              value={formData.faturamento}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.faturamento ? errors.faturamento : undefined}
              required
            />

            {/* Dor */}
            <Select
              label="Qual sua maior dor hoje?"
              name="dor"
              placeholder="Selecione uma opcao"
              options={dorOptions}
              value={formData.dor}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.dor ? errors.dor : undefined}
              required
            />
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={loading}
            className="mt-6"
          >
            {submitText}
          </Button>

          {/* Trust Badges */}
          {showTrustBadges && (
            <div className="flex flex-wrap justify-center gap-4 mt-6 text-xs text-[#737389]">
              <div className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-[#10B981]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>100% Seguro</span>
              </div>
              <div className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-[#10B981]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
                <span>Dados Protegidos</span>
              </div>
              <div className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-[#10B981]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                <span>Resposta em 24h</span>
              </div>
            </div>
          )}
        </form>
      </div>
    );
  }
);

DiagnosticForm.displayName = "DiagnosticForm";

export { DiagnosticForm };
