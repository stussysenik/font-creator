<script lang="ts">
  import { useMachine } from '@xstate/svelte';
  import { fontMachine } from '$lib/machines/fontMachine';
  import { onMount } from 'svelte';
  import { Command, Search, Settings, Type } from 'lucide-svelte';
  import init, { FontEngine } from '../../rust-font-engine/pkg/rust_font_engine';

  const { snapshot, send } = useMachine(fontMachine);
  let canvas: HTMLCanvasElement;
  let engine: FontEngine;

  const googleFonts = [
    { name: 'Inter', category: 'Sans Serif' },
    { name: 'Roboto', category: 'Sans Serif' },
    { name: 'Playfair Display', category: 'Serif' },
    { name: 'Montserrat', category: 'Sans Serif' },
    { name: 'Open Sans', category: 'Sans Serif' },
    { name: 'Lato', category: 'Sans Serif' },
    { name: 'Poppins', category: 'Sans Serif' },
  ];

  onMount(async () => {
    try {
      await init();
      if (canvas) {
        engine = await FontEngine.create(canvas);
        engine.render();
      }
    } catch (e) {
      console.error('Failed to load WASM engine:', e);
    }
  });

  function handleKeydown(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      send({ type: 'TOGGLE_COMMANDS' });
    }
  }
</script>

<svelte:window on:keydown={handleKeydown} />

<main class="h-screen w-screen bg-black text-white flex flex-col font-sans">
  <!-- Top Bar -->
  <header class="p-4 border-b border-zinc-800 flex justify-between items-center">
    <div class="flex items-center gap-2">
      <div class="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-black font-bold">F</div>
      <span class="font-medium tracking-tight">FONT CREATOR</span>
    </div>
    <div class="flex items-center gap-4 text-zinc-400">
      <div class="px-2 py-1 bg-zinc-900 rounded border border-zinc-800 text-xs">⌘K for Commands</div>
      <Settings size={20} class="cursor-pointer hover:text-white transition-colors" />
    </div>
  </header>

  <!-- Editor Workspace -->
  <div class="flex-1 relative overflow-hidden flex">
    <!-- Main Canvas Area -->
    <div class="flex-1 flex flex-col items-center justify-center p-12 bg-zinc-950">
      <div class="w-full max-w-4xl space-y-8">
        <input 
          type="text" 
          value={$snapshot.context.text}
          on:input={(e) => send({ type: 'UPDATE_TEXT', value: e.currentTarget.value })}
          class="bg-transparent text-8xl w-full text-center focus:outline-none font-light tracking-tighter"
          placeholder="Type something..."
        />
        
        <!-- WebGPU Surface -->
        <div class="w-full aspect-video rounded-2xl border border-zinc-800 overflow-hidden bg-black relative group">
          <canvas bind:this={canvas} class="w-full h-full"></canvas>
          <div class="absolute inset-0 flex items-center justify-center text-zinc-700 pointer-events-none group-hover:text-zinc-500 transition-colors">
            Bezier Engine v0.1 (WASM)
          </div>
        </div>
      </div>
    </div>

    <!-- Sidebar (Optional properties) -->
    <aside class="w-80 border-l border-zinc-800 p-6 space-y-6 bg-black">
      <div>
        <label class="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">Font Family</label>
        <div class="text-xl font-medium">{$snapshot.context.selectedFont || 'Inter'}</div>
      </div>
      
      <div class="space-y-4">
        <label class="text-xs uppercase tracking-widest text-zinc-500 block">Weight</label>
        <input type="range" min="100" max="900" step="100" class="w-full accent-white" />
        
        <label class="text-xs uppercase tracking-widest text-zinc-500 block">Size</label>
        <input type="range" min="12" max="256" step="1" class="w-full accent-white" />
      </div>
    </aside>
  </div>

  <!-- Command Palette Overlay -->
  {#if $snapshot.matches('searching')}
    <div class="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-start justify-center pt-32">
      <div class="w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div class="p-4 border-b border-zinc-800 flex items-center gap-3">
          <Search size={20} class="text-zinc-500" />
          <input 
            type="text" 
            autofocus
            class="bg-transparent w-full focus:outline-none text-lg" 
            placeholder="Search fonts or commands..."
          />
        </div>
        <div class="max-h-96 overflow-y-auto p-2">
          <div class="px-3 py-2 text-xs text-zinc-500 uppercase tracking-widest font-semibold">Google Fonts</div>
          {#each googleFonts as font}
            <button 
              on:click={() => send({ type: 'SELECT_FONT', font: font.name })}
              class="w-full text-left px-3 py-2 rounded hover:bg-zinc-800 flex justify-between group transition-colors"
            >
              <span class="flex items-center gap-2">
                <Type size={14} class="text-zinc-500" />
                {font.name}
              </span>
              <span class="text-zinc-600 group-hover:text-zinc-400 text-xs self-center">{font.category}</span>
            </button>
          {/each}
        </div>
      </div>
    </div>
  {/if}
</main>

<style>
  :global(body) {
    margin: 0;
    overflow: hidden;
  }
</style>
