import alert from '../assets/icons/alert.svg'

// Figma "Error message": dark grey text with an orange-red icon. Form type sits in a bordered box.
export default function ErrorMessage({ id, message, form }: { id?: string; message: string; form?: boolean }) {
  return (
    <div id={id} className={`error${form ? ' error--form' : ''}`} role={form ? 'alert' : undefined}>
      <img src={alert} alt="" width={24} height={24} />
      <p>{message}</p>
    </div>
  )
}
