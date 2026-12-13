import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, CircleCheck, ImagePlus, Loader2, Trash2 } from 'lucide-react'
import {
  displayValue,
  labelOf,
  validateAll,
  type KycField,
  type KycFile,
  type KycStep,
} from '../../lib/kyc'
import { cn } from '../../lib/utils'
import { Button } from '../ui/Button'
import { Field, Input, Select, Textarea } from '../ui/Field'

/* 图片本地压缩：长边 ≤ 520px / JPEG 0.72，避免 localStorage 爆配额 */
async function fileToThumb(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(String(r.result))
    r.onerror = () => rej(new Error('读取失败'))
    r.readAsDataURL(file)
  })
  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image()
    i.onload = () => res(i)
    i.onerror = () => rej(new Error('图片解析失败'))
    i.src = dataUrl
  })
  const max = 520
  const scale = Math.min(1, max / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * scale)
  canvas.height = Math.round(img.height * scale)
  canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.72)
}

/**
 * 单页长表单：所有区块一次铺开，左侧锚点目录跳转，底部一次提交。
 * ── 会员认证与收款认证共用，只是 steps 不同
 * ── 提交时全量校验，自动滚到第一个出错的字段
 */
export function KycForm({
  formKey,
  steps,
  initialData,
  initialFiles,
  submitText = '提交认证',
  onSubmit,
}: {
  /** 用于区分不同表单的锚点 id 前缀 */
  formKey: string
  steps: KycStep[]
  initialData?: Record<string, string>
  initialFiles?: Record<string, KycFile>
  submitText?: string
  onSubmit: (data: Record<string, string>, files: Record<string, KycFile>) => void
}) {
  const [data, setData] = useState<Record<string, string>>(initialData ?? {})
  const [files, setFiles] = useState<Record<string, KycFile>>(initialFiles ?? {})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [activeKey, setActiveKey] = useState(steps[0]?.key ?? '')
  const [touched, setTouched] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  const errorCount = Object.values(errors).filter(Boolean).length
  const totalFields = useMemo(
    () => steps.reduce((n, s) => n + s.fields.filter((f) => f.type !== 'agree').length, 0),
    [steps],
  )
  const filled = useMemo(
    () =>
      steps.reduce(
        (n, s) =>
          n +
          s.fields.filter((f) =>
            f.type === 'upload' ? !!files[f.name] : f.type === 'agree' ? false : !!data[f.name]?.trim(),
          ).length,
        0,
      ),
    [steps, data, files],
  )

  /* 锚点：滚动时高亮当前区块 */
  useEffect(() => {
    const root = wrapRef.current
    if (!root) return
    const onScroll = () => {
      let current = steps[0]?.key ?? ''
      for (const s of steps) {
        const el = document.getElementById(`${formKey}-${s.key}`)
        if (el && el.getBoundingClientRect().top <= 160) current = s.key
      }
      setActiveKey(current)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [formKey, steps])

  const set = (k: string, v: string) => {
    setData((p) => ({ ...p, [k]: v }))
    setErrors((p) => (p[k] ? { ...p, [k]: '' } : p))
  }

  const go = (key: string) => {
    document
      .getElementById(`${formKey}-${key}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const submit = () => {
    const errs = validateAll(steps, data, files)
    setErrors(errs)
    setTouched(true)
    const first = Object.keys(errs)[0]
    if (first) {
      const el = wrapRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el?.querySelector<HTMLElement>('input,select,textarea,button')?.focus({ preventScroll: true })
      return
    }
    setSubmitting(true)
    window.setTimeout(() => {
      onSubmit(data, files)
      setSubmitting(false)
    }, 550)
  }

  return (
    <div ref={wrapRef} className="grid gap-5 xl:grid-cols-[188px_minmax(0,1fr)]">
      {/* ── 桌面：锚点目录 ── */}
      <aside className="hidden xl:block">
        <div className="sticky top-[92px]">
          <p className="px-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-300">
            表单目录
          </p>
          <ol className="mt-2 space-y-0.5">
            {steps.map((s, i) => {
              const active = activeKey === s.key
              const bad = s.fields.some((f) => errors[f.name])
              return (
                <li key={s.key}>
                  <button
                    type="button"
                    onClick={() => go(s.key)}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-[8px] px-2 py-1.5 text-left text-[12.5px] font-semibold transition-colors',
                      active ? 'bg-brand-50 text-brand-800' : 'text-ink-500 hover:bg-line-soft',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[10px] font-bold',
                        bad
                          ? 'bg-danger-soft text-danger'
                          : active
                            ? 'bg-brand-600 text-white'
                            : 'bg-line-soft text-ink-400',
                      )}
                    >
                      {bad ? '!' : i + 1}
                    </span>
                    <span className="truncate">{s.title}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="mt-4 rounded-[10px] border border-line bg-canvas/50 px-3 py-2.5">
            <p className="text-[11px] font-semibold text-ink-500">
              已填 {filled} / {totalFields} 项
            </p>
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-line">
              <span
                className="block h-full rounded-full bg-brand-600 transition-[width]"
                style={{ width: `${Math.round((filled / Math.max(1, totalFields)) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        {/* ── 移动 / 平板：横向锚点条 ── */}
        <div className="no-scrollbar sticky top-16 z-10 -mx-1 mb-3 flex gap-1.5 overflow-x-auto bg-canvas/40 px-1 py-2 backdrop-blur xl:hidden">
          {steps.map((s, i) => {
            const bad = s.fields.some((f) => errors[f.name])
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => go(s.key)}
                className={cn(
                  'whitespace-nowrap rounded-full border px-2.5 py-1 text-[11.5px] font-semibold',
                  bad
                    ? 'border-danger/40 bg-danger-soft text-danger'
                    : activeKey === s.key
                      ? 'border-brand-200 bg-brand-50 text-brand-700'
                      : 'border-line bg-white text-ink-500',
                )}
              >
                {i + 1}. {s.title}
              </button>
            )
          })}
        </div>

        <div className="space-y-4">
          {steps.map((step, i) => (
            <section
              key={step.key}
              id={`${formKey}-${step.key}`}
              className="scroll-mt-32 rounded-[16px] border border-line bg-white p-5 md:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-brand-600">
                    Section {i + 1} / {steps.length}
                  </p>
                  <h2 className="mt-1.5 text-[17px] font-black tracking-[-0.02em] text-ink-900 md:text-[18px]">
                    {step.title}
                  </h2>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-ink-400">{step.desc}</p>
                </div>
                <step.icon size={19} className="mt-1 shrink-0 text-ink-200" />
              </div>

              {/* 确认区回显前面所有字段 */}
              {step.key === 'confirm' && (
                <dl className="mt-4 divide-y divide-line-soft rounded-[10px] border border-line bg-canvas/40 px-4">
                  {steps
                    .filter((s) => s.key !== 'confirm')
                    .flatMap((s) => s.fields.filter((f) => f.type !== 'agree'))
                    .map((f) => (
                      <div key={f.name} className="flex items-start justify-between gap-4 py-2.5">
                        <dt className="shrink-0 text-[12px] text-ink-400">{labelOf(f, data)}</dt>
                        <dd className="min-w-0 break-all text-right text-[12.5px] font-semibold text-ink-900">
                          {displayValue(f, data, files)}
                        </dd>
                      </div>
                    ))}
                </dl>
              )}

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {step.fields.map((f) => (
                  <div
                    key={f.name}
                    data-field={f.name}
                    className={f.half && f.type !== 'agree' ? 'sm:col-span-1' : 'sm:col-span-2'}
                  >
                    <FieldControl
                      field={f}
                      data={data}
                      files={files}
                      error={errors[f.name]}
                      onChange={set}
                      onFile={(name, file) => {
                        setFiles((p) => ({ ...p, [name]: file }))
                        setErrors((p) => (p[name] ? { ...p, [name]: '' } : p))
                      }}
                      onClearFile={(name) =>
                        setFiles((p) => {
                          const nextFiles = { ...p }
                          delete nextFiles[name]
                          return nextFiles
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* 提交区 */}
        <div className="mt-4 flex flex-col gap-3 rounded-[16px] border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between md:p-5">
          <div className="min-w-0">
            {touched && errorCount > 0 ? (
              <p className="text-[12px] font-semibold text-danger">
                还有 {errorCount} 项未通过校验，已为你定位到第一个问题
              </p>
            ) : (
              <p className="text-[11.5px] leading-relaxed text-ink-400">
                提交后进入人工审核，通常 1 个工作日内出结果；驳回会写明原因，资料会保留可改。
              </p>
            )}
          </div>
          <Button size="lg" className="shrink-0" onClick={submit} disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 size={15} className="animate-spin" /> 提交中
              </>
            ) : (
              <>
                {submitText} <CircleCheck size={15} />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

function FieldControl({
  field: f,
  data,
  files,
  error,
  onChange,
  onFile,
  onClearFile,
}: {
  field: KycField
  data: Record<string, string>
  files: Record<string, KycFile>
  error?: string
  onChange: (name: string, value: string) => void
  onFile: (name: string, file: KycFile) => void
  onClearFile: (name: string) => void
}) {
  const label = labelOf(f, data)

  if (f.type === 'agree') {
    return (
      <div>
        <ul className="space-y-2 rounded-[10px] border border-line bg-canvas/40 p-3.5">
          {(f.items ?? []).map((t) => (
            <li key={t} className="flex items-start gap-2 text-[12px] leading-relaxed text-ink-500">
              <Check size={12} className="mt-[3px] shrink-0 text-brand-600" />
              {t}
            </li>
          ))}
        </ul>
        <label className="mt-3 flex items-start gap-2 text-[12px] font-semibold text-ink-700">
          <input
            type="checkbox"
            checked={data[f.name] === '1'}
            onChange={(e) => onChange(f.name, e.target.checked ? '1' : '')}
            className="mt-[2px] h-3.5 w-3.5 accent-brand-600"
          />
          {f.label}
        </label>
        {error && <p className="mt-1.5 text-[12px] text-danger">{error}</p>}
      </div>
    )
  }

  if (f.type === 'upload') {
    const file = files[f.name]
    return (
      <div>
        <p className="mb-1.5 flex items-center gap-1 text-[12.5px] font-semibold text-ink-700">
          {label}
          {f.optional ? (
            <span className="font-normal text-ink-300">· 选填</span>
          ) : (
            <span className="text-danger">*</span>
          )}
        </p>
        {file ? (
          <div className="flex items-center gap-2.5 rounded-[10px] border border-line bg-white p-2">
            <img src={file.dataUrl} alt={label} className="h-12 w-16 shrink-0 rounded-[6px] object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold text-ink-900">{file.name}</p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-ok">
                <Check size={10} /> 已上传
              </p>
            </div>
            <button
              type="button"
              onClick={() => onClearFile(f.name)}
              className="shrink-0 rounded-md p-1.5 text-ink-300 hover:bg-danger-soft hover:text-danger"
              aria-label={`删除${label}`}
            >
              <Trash2 size={13} />
            </button>
          </div>
        ) : (
          <label
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-line bg-canvas/40 px-3 py-4 text-center transition-colors hover:border-brand-300 hover:bg-brand-50/40',
              error && 'border-danger/60 bg-danger-soft/40',
            )}
          >
            <ImagePlus size={17} className="text-ink-300" />
            <span className="text-[12px] font-semibold text-ink-500">点击上传</span>
            <span className="text-[10.5px] leading-tight text-ink-300">{f.hint ?? 'JPG / PNG，单张 ≤ 5MB'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const picked = e.target.files?.[0]
                if (!picked) return
                const dataUrl = await fileToThumb(picked)
                onFile(f.name, { name: picked.name, dataUrl })
              }}
            />
          </label>
        )}
        {error ? (
          <p className="mt-1.5 text-[12px] text-danger">{error}</p>
        ) : (
          file && f.hint && <p className="mt-1.5 text-[12px] text-ink-300">{f.hint}</p>
        )}
      </div>
    )
  }

  if (f.type === 'phone') {
    return (
      <Field
        label={f.optional ? `${label} · 选填` : label}
        required={!f.optional}
        error={error}
        hint={f.hint}
      >
        <div className="flex gap-2">
          <Select
            value={data[`${f.name}Country`] ?? '+86'}
            onChange={(e) => onChange(`${f.name}Country`, e.target.value)}
            className="w-[92px] shrink-0"
            aria-label="区号"
          >
            <option value="+86">+86</option>
            <option value="+852">+852</option>
            <option value="+853">+853</option>
            <option value="+886">+886</option>
          </Select>
          <Input
            value={data[f.name] ?? ''}
            onChange={(e) => onChange(f.name, e.target.value.replace(/\D/g, '').slice(0, 12))}
            placeholder="手机号"
            inputMode="numeric"
            className="flex-1"
          />
        </div>
      </Field>
    )
  }

  return (
    <Field
      label={f.optional ? `${label} · 选填` : label}
      required={!f.optional}
      error={error}
      hint={f.hint}
    >
      {f.type === 'select' ? (
        <Select value={data[f.name] ?? ''} onChange={(e) => onChange(f.name, e.target.value)}>
          <option value="">请选择</option>
          {(f.options ?? []).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </Select>
      ) : f.type === 'textarea' ? (
        <Textarea
          value={data[f.name] ?? ''}
          onChange={(e) => onChange(f.name, e.target.value)}
          placeholder={f.placeholder}
          rows={3}
          maxLength={f.maxLength}
        />
      ) : (
        <Input
          type={f.type === 'date' ? 'date' : 'text'}
          value={data[f.name] ?? ''}
          onChange={(e) => onChange(f.name, e.target.value)}
          placeholder={f.placeholder}
          maxLength={f.maxLength}
        />
      )}
    </Field>
  )
}
