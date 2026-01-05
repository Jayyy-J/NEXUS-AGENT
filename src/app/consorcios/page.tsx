// src/app/consorcios/page.tsx
'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

// Componente para la página de generación de consorcios
export default function ConsortiumGeneratorPage() {
  const [requirement, setRequirement] = useState('');
  const [consortium, setConsortium] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setConsortium(null);

    const response = await fetch('/api/orchestrator/generate-consortium', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requirement }),
    });

    if (response.ok) {
      const data = await response.json();
      setConsortium(data);
    } else {
      // Manejar el error
      console.error('Error al generar el consorcio');
    }
    setIsLoading(false);
  };

  return (
    <div className="flex min-h-screen bg-slate-900 text-white items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-2xl text-slate-200">Generador de Consorcios</CardTitle>
            <CardDescription className="text-slate-400">
              Describe tu necesidad y el agente de IA ensamblará el equipo perfecto para la misión.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit}>
              <div className="grid w-full items-center gap-4">
                <div className="flex flex-col space-y-1.5">
                  <Input
                    id="requirement"
                    placeholder="Ej: 'Necesito un equipo para auditar un smart contract de un protocolo DeFi.'"
                    value={requirement}
                    onChange={(e) => setRequirement(e.target.value)}
                    className="bg-slate-700 border-slate-600 placeholder:text-slate-500"
                  />
                </div>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Ensamblando Equipo...' : 'Generar Consorcio'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {consortium && (
          <Card className="mt-6 bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle>Acuerdo de Consorcio Virtual</CardTitle>
            </CardHeader>
            <CardContent>
              <p><strong>Misión:</strong> {consortium.mission_brief}</p>
              <h3 className="font-bold mt-4">Miembros del Equipo:</h3>
              <ul className="list-disc pl-5">
                {consortium.members.map((member: any, index: number) => (
                  <li key={index}><strong>{member.role}:</strong> Perfil ID {member.profile_id.substring(0, 8)}...</li>
                ))}
              </ul>
              <p className="mt-4"><strong>Costo Estimado:</strong> {consortium.estimated_cost}</p>
              <p><strong>Duración:</strong> {consortium.timeline}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
