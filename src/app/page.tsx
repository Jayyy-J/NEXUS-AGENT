// src/app/page.tsx
'use client';

import { useChat } from 'ai/react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

// Componente principal de la aplicación que renderiza la interfaz de chat
export default function ChatPage() {
  const { messages, input, handleInputChange, handleSubmit } = useChat({
    api: '/api/chat', // Apunta a nuestro endpoint de backend
  });

  return (
    <div className="flex min-h-screen bg-slate-900 text-white items-center justify-center">
      <Card className="w-[440px] bg-slate-800 border-slate-700 grid grid-rows-[min-content_1fr_min-content]">
        <CardHeader>
          <CardTitle className="text-xl text-slate-200">Nexus-Agent: Registro de Genoma</CardTitle>
        </CardHeader>
        <CardContent className="overflow-y-auto h-96 pr-4">
          <div className="space-y-4">
            {messages.length > 0 ? (
              messages.map(m => (
                <div key={m.id} className="flex gap-3">
                  <span className={`relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full font-bold items-center justify-center ${m.role === 'user' ? 'bg-slate-600' : 'bg-sky-500'}`}>
                    {m.role === 'user' ? 'U' : 'A'}
                  </span>
                  <p className="leading-relaxed">
                    <span className="block font-bold text-slate-300 capitalize">{m.role === 'user' ? 'Usuario' : 'Agente'}</span>
                    {m.content}
                  </p>
                </div>
              ))
            ) : (
              <div className="flex gap-3">
                <span className="relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full font-bold items-center justify-center bg-sky-500">
                  A
                </span>
                <p className="leading-relaxed">
                  <span className="block font-bold text-slate-300">Agente</span>
                  Bienvenido a Nexus-Agent. Estoy aquí para ayudarte a construir tu Genoma Profesional. Para empezar, ¿cuáles son tus 3 habilidades técnicas más fuertes? Por favor, indica la habilidad, tu nivel de dominio (1-10) y tus años de experiencia.
                </p>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter>
          <form onSubmit={handleSubmit} className="w-full flex items-center space-x-2">
            <Input
              value={input}
              onChange={handleInputChange}
              className="flex-1 bg-slate-700 border-slate-600 placeholder:text-slate-500"
              placeholder="Escribe tu respuesta aquí..."
            />
            <Button type="submit">Enviar</Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}
