import React from 'react';
import { Database, Shield, X } from 'lucide-react';
import { FIREBASE_BLUEPRINT } from '../services/repository';

export function SettingsArchitectureModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#06101D]/70 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0B192C] text-orange-400 flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-[#0B192C]">
                Firebase-Ready Production Architecture
              </h3>
              <p className="text-xs text-slate-500">
                Currently running in DEMO MODE using browser localStorage
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm">
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex gap-3">
            <Shield className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
            <div className="text-xs text-slate-700 leading-relaxed">
              <p className="font-bold text-[#0B192C] mb-1">Youth Privacy & Compliance Plan</p>
              All data shown in this school showcase is fictional sample data stored locally. Production deployment replaces the repository layer with Firebase Authentication + Firestore Security Rules, enforcing signed parent/guardian consent, strict privacy on guardian contact subcollections, and supervised coach/admin chat moderation.
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-[#0B192C] mb-2">
              Planned Firestore Collections & Access Control
            </h4>
            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
              {FIREBASE_BLUEPRINT.collections.map((c) => (
                <div key={c.path} className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#0B192C]">{c.path}</span>
                  <span className="text-slate-600">{c.access}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="text-xs text-slate-500 flex flex-wrap justify-between gap-2 pt-3 border-t border-slate-100">
            <span>Auth Providers: {FIREBASE_BLUEPRINT.authProviders.join(' · ')}</span>
            <span>Repository: src/services/repository.ts</span>
          </div>
        </div>
      </div>
    </div>
  );
}
