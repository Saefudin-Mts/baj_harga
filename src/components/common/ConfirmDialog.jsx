import Modal from './Modal'

export default function ConfirmDialog({
  open,
  title = 'Hapus data?',
  description,
  onCancel,
  onConfirm
}) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      description={description}
      size="small"
    >
      <div className="dialog-actions">
        <button className="secondary-button" onClick={onCancel}>
          Batal
        </button>
        <button className="danger-button" onClick={onConfirm}>
          Ya, Hapus
        </button>
      </div>
    </Modal>
  )
}