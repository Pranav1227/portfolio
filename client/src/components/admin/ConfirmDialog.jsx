import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({
  isOpen,
  title = 'Confirm Deletion',
  message = 'Are you sure you want to permanently delete this record? This action cannot be undone.',
  confirmLabel = 'Delete Permanently',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-bg/80 backdrop-blur-sm flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-surface border border-border rounded-lg max-w-md w-full p-6 shadow-2xl space-y-4"
        >
          <div className="flex items-center gap-3 text-red-400">
            <div className="p-2 rounded bg-red-500/10 border border-red-500/20">
              <AlertTriangle className="w-5 h-5 text-red-400" />
            </div>
            <h3 className="font-serif text-xl text-text">{title}</h3>
          </div>

          <p className="text-muted text-sm font-sans leading-relaxed">
            {message}
          </p>

          <div className="pt-4 flex justify-end gap-3 border-t border-border/50">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-border rounded text-xs font-mono uppercase tracking-wider text-muted hover:text-text hover:border-accent transition-colors"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-mono uppercase tracking-wider transition-colors"
            >
              {confirmLabel}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
