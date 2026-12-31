/*
 * ReiAyanamiPet — Interactive Rei Ayanami pixel-art oneko pet
 * Compatible with both Equicord and Vencord (userplugin).
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./styles.css";

import { definePluginSettings } from "@api/Settings";
import definePlugin, { OptionType } from "@utils/types";

const DEFAULT_SPRITE_BASE_URL =
    "https://raw.githubusercontent.com/noemiarz/dotfiles/main/macos/newtab/sprites";

const STATES = [
    "idle",
    "walking",
    "sitting_down",
    "sleeping",
    "getting_dragged_up",
    "lifted_and_held_up_f",
] as const;

type PetStateName = (typeof STATES)[number];
const DRAG_STATES: readonly PetStateName[] = ["getting_dragged_up", "lifted_and_held_up_f"];

const DIRS = [
    "east",
    "south-east",
    "south",
    "south-west",
    "west",
    "north-west",
    "north",
    "north-east",
] as const;

type PetDir = (typeof DIRS)[number];
const FRONT_DIRS: readonly PetDir[] = ["south", "south-east", "south-west"];
const SIT_DIRS: readonly PetDir[] = ["south", "south-east", "south-west", "east", "west"];
const SLEEP_LEFT_DIRS: readonly PetDir[] = ["west", "south-west"];
const SLEEP_RIGHT_DIRS: readonly PetDir[] = ["east", "south-east"];

interface FoodItem {
    id: string;
    name: string;
    favorite?: boolean;
    isDrink?: boolean;
    isMeat?: boolean;
    lines: string[];
}

const FOODS: readonly FoodItem[] = [
    {
        id: "ramen",
        name: "Garlic Ramen",
        favorite: true,
        lines: [
            "Garlic ramen, no pork... thank you.",
            "...Warm. This is my favorite.",
            "Delicious...",
        ],
    },
    {
        id: "fanta",
        name: "Fanta (LCL)",
        isDrink: true,
        lines: [
            "Tastes like LCL...",
            "Wait... is this LCL or Fanta?",
            "It all returns to Fanta...",
            "Smells like blood... oh, it's orange soda.",
            "Instrumentality in a can...",
            "Tastes like Third Impact.",
            "Wait... did Shinji turn into this?",
        ],
    },
    {
        id: "tofu",
        name: "Tofu & Edamame",
        lines: [
            "Simple and clean... thank you.",
            "Tofu and edamame... I like this.",
            "...Thank you for the meal.",
        ],
    },
    {
        id: "salad",
        name: "Garden Salad",
        lines: [
            "Fresh vegetables... crisp.",
            "I prefer vegetables. Thank you.",
            "Light and refreshing.",
        ],
    },
    {
        id: "pancakes",
        name: "Bread Stack",
        lines: [
            "Warm bread... comforting.",
            "...It's soft and good.",
            "Thank you for sharing.",
        ],
    },
    {
        id: "veggie_burger",
        name: "Veggie Burger",
        lines: [
            "So tall... how do I bite this?",
            "No meat inside? ...Then I'll eat it.",
            "...Surprisingly good.",
        ],
    },
    {
        id: "rubik_cake",
        name: "Cube Cake",
        lines: [
            "...Do I solve it first, or eat it?",
            "Strange geometry... sweet though.",
            "An unfamiliar ration...",
        ],
    },
    {
        id: "mystery_stew",
        name: "Mystery Stew",
        lines: [
            "Is this... Misato's cooking?",
            "...Green steam? I'll try one sip.",
            "Questionable color... not bad though.",
        ],
    },
    {
        id: "meat_burger",
        name: "Bacon Burger",
        isMeat: true,
        lines: [
            "I don't eat meat.",
            "No thank you... I don't eat meat.",
            "...Please take it back. I don't eat meat.",
        ],
    },
];

const LINES = {
    greetMorning: [
        "Good morning.",
        "You're up early.",
        "EVA-00 systems nominal.",
        "Morning...",
        "Sync rate stable.",
        "A new day in Tokyo-3.",
        "Did you sleep well?",
        "The morning light is pale.",
    ],
    greetDay: [
        "Welcome back.",
        "Awaiting orders.",
        "Do you have a mission today?",
        "...Hello.",
        "Unit-00 standing by.",
        "I was waiting.",
        "All systems green.",
        "Ready when you are.",
    ],
    greetEvening: [
        "Good evening.",
        "The sky is quiet tonight.",
        "Still working...?",
        "The sun has set.",
        "Long day?",
        "Evening synchronization complete.",
        "You worked hard today.",
    ],
    greetNight: [
        "It's late... remember to rest.",
        "The moon is quiet tonight.",
        "Still awake...?",
        "Don’t push yourself too far.",
        "The night is very still.",
        "Even pilots need sleep.",
        "I’ll keep watch while you work.",
    ],
    pet: [
        "...Thank you.",
        "Warm...",
        "I don't mind this.",
        "What is this feeling...?",
        "Words of gratitude. The very first words.",
        "You don't have to worry about me.",
        "...",
        "Is this... kindness?",
        "Your hand is warm.",
        "I just... don’t know what face to make.",
        "...Should I smile?",
        "Because I have a bond with everyone.",
        "My heart feels quiet.",
        "You came to see me?",
    ],
    grab: [
        "Ah—",
        "Where are we going?",
        "Hold on.",
        "Deploying...?",
        "...?",
        "Please be gentle.",
        "Unscheduled relocation...",
        "Why are you lifting me?",
        "My feet left the ground...",
        "Wait...",
    ],
    dragQuip: [
        "I am not a doll.",
        "Still carrying me...?",
        "Where are you taking me?",
    ],
    drop: [
        "Landed.",
        "Here is fine.",
        "Position confirmed.",
        "Back on solid ground.",
        "Coordinates updated.",
        "...Safe.",
        "I can walk on my own, you know.",
    ],
    follow: [
        "Wait for me.",
        "I'll come with you.",
        "Following.",
        "Synchronizing...",
        "Where are you going?",
        "Lead the way.",
        "Matching your pace.",
        "I won’t fall behind.",
        "On your six.",
        "Walking together...",
    ],
    stopFollow: [
        "Okay, I'll stay here.",
        "Disengaging follow mode.",
        "Standing by.",
        "I'll stop following for now.",
    ],
    sit: [
        "I'll sit here for a bit.",
        "Resting my legs.",
        "Peaceful...",
        "Just watching.",
        "It’s calm down here.",
        "Observing.",
        "No hurry.",
        "Quiet moments are nice.",
        "Taking a short break.",
    ],
    sleep: [
        "Getting sleepy...",
        "Entering standby...",
        "Goodnight...",
        "Closing my eyes for a moment...",
        "Powering down...",
        "So drowsy...",
        "Drifting into LCL...",
    ],
    wake: [
        "Mm...?",
        "I was dreaming...",
        "I'm awake.",
        "...Did you call me?",
        "Standby ended.",
        "I saw the moon in my dream...",
        "Systems resuming...",
    ],
    overstimWarn: [
        "...That's a bit much.",
        "Too close...",
        "Slow down...",
        "My AT Field is tingling...",
    ],
    overstim: [
        "Too much... I need some quiet.",
        "Please stop... I'm going to lie down.",
        "AT Field at maximum... retreating.",
        "Too loud... I need to rest.",
        "That's enough... I'm going to sleep.",
    ],
    retreatBusy: [
        "I need a moment...",
        "Please... quiet for a bit.",
        "Going to sleep...",
    ],
    overstimSleep: [
        "Zzz... please let me rest.",
        "...Still tired.",
        "Not right now... resting.",
    ],
    ambient: [
        "So quiet here...",
        "The sea looks calm.",
        "No AT Field detected.",
        "EVA-00 on standby.",
        "I like the quiet.",
        "Who am I...?",
        "What am I...?",
        "If I smile... is that alright?",
        "Everything feels peaceful.",
        "Red eyes, blue hair...",
        "...",
        "Man fears the darkness...",
        "People cannot live without forgetting.",
        "A bond through the Eva...",
        "The wind feels cool.",
        "No Angels on radar.",
        "I wonder if it will rain.",
        "The water goes on forever.",
        "Just the sound of the waves...",
        "Am I the third, or the second...?",
        "Miso soup sounds nice.",
        "I don’t eat meat.",
        "Sync ratio holding steady.",
        "I am myself.",
    ],
} as const;

type RadialButtonElement = HTMLButtonElement & { _onRadialActivate?: () => void };
type PetMode = "idle" | "wander" | "follow" | "sit" | "sleep" | "drag" | "menu" | "eat" | "retreat";

const BASE_SPRITE_SIZE = 72;
const EDGE_MARGIN = 56;
const FOLLOW_STOP_RADIUS = 58;
const FOLLOW_TRIGGER_DIST = 90;
const SLEEP_WAKE_DIST = 42;
const WANDER_SPEED = 95;
const FOLLOW_SPEED = 125;
const RETREAT_SPEED = 145;
const STEP_INTERVAL_MS = 165;
const ZZZ_INTERVAL_MS = 1500;
const DRAG_THRESHOLD_PX = 6;
const HOLD_RING_DELAY_MS = 90;
const HOLD_MENU_DELAY_MS = 380;
const AUTO_SPEECH_COOLDOWN_MS = 6500;
const OVERSTIM_WINDOW_MS = 4500;
const OVERSTIM_WARN_COUNT = 4;
const OVERSTIM_TRIGGER_COUNT = 6;
const MANUAL_SIT_DURATION_MS = 90000;

function rand(min: number, max: number): number {
    return min + Math.random() * (max - min);
}

function pick<T>(list: readonly T[]): T {
    return list[Math.floor(Math.random() * list.length)];
}

function clamp(val: number, min: number, max: number): number {
    return Math.min(Math.max(val, min), max);
}

function sanitizeBaseUrl(raw: string): string {
    const trimmed = (raw || "").trim().replace(/\/+$/, "");
    return trimmed || DEFAULT_SPRITE_BASE_URL;
}

let activePet: ReiPetController | null = null;

const settings = definePluginSettings({
    speechBubbles: {
        type: OptionType.BOOLEAN,
        description: "Show Rei's speech bubbles",
        default: true,
        onChange: (value: boolean) => {
            activePet?.setSpeechEnabled(value);
        },
    },
    followCursor: {
        type: OptionType.BOOLEAN,
        description: "Allow Rei to follow your cursor around Discord",
        default: true,
    },
    overstimulation: {
        type: OptionType.BOOLEAN,
        description: "Rei gets overstimulated and naps if petted too fast",
        default: true,
        onChange: (value: boolean) => {
            if (!value) activePet?.clearOverstimulation();
        },
    },
    scale: {
        type: OptionType.SLIDER,
        description: "Size multiplier for Rei",
        default: 1,
        markers: [0.75, 1, 1.25, 1.5],
        stickToMarkers: false,
        onChange: (value: number) => {
            activePet?.setScale(value);
        },
    },
    speed: {
        type: OptionType.SLIDER,
        description: "Walking speed multiplier",
        default: 1,
        markers: [0.5, 0.75, 1, 1.25, 1.5],
        stickToMarkers: false,
    },
    spriteBaseUrl: {
        type: OptionType.STRING,
        description: "Base URL for Rei and food sprite PNGs",
        default: DEFAULT_SPRITE_BASE_URL,
        onChange: () => {
            activePet?.refreshSprites();
        },
    },
    petCount: {
        type: OptionType.NUMBER,
        description: "Persistent count of pets given to Rei",
        default: 0,
        hidden: true,
    },
});

class ReiPetController {
    private root: HTMLDivElement;
    private holdRing: HTMLDivElement;
    private sprite: HTMLImageElement;
    private cooldownEl: HTMLDivElement;
    private bubble: HTMLDivElement;
    private fxLayer: HTMLDivElement;
    private radialMenu: HTMLDivElement;

    private destroyed = false;
    private speechEnabled = settings.store.speechBubbles;
    private scale = clamp(Number(settings.store.scale) || 1, 0.5, 2.5);
    private mode: PetMode = "idle";
    private dir: PetDir = "south";
    private x = 220;
    private y = 420;
    private targetX = 220;
    private targetY = 420;

    private mouseX = -9999;
    private mouseY = -9999;
    private lastMouseMoveAt = 0;
    private lastMouseDist = Infinity;

    private rafId: number | null = null;
    private lastFrameAt = 0;
    private stepAccumMs = 0;
    private stepPhase = false;

    private stateTimerId: number | null = null;
    private glanceTimerId: number | null = null;
    private zzzTimerId: number | null = null;
    private zzzInitTimerId: number | null = null;
    private greetTimerId: number | null = null;
    private ambientTimerId: number | null = null;
    private dragQuipTimerId: number | null = null;
    private dragSettleTimerId: number | null = null;
    private dragPoseSwapTimerId: number | null = null;
    private holdRingTimerId: number | null = null;
    private holdMenuTimerId: number | null = null;
    private refuseResetTimerId: number | null = null;
    private feedTimerIds: number[] = [];
    private bubbleHideTimerId: number | null = null;
    private bubbleClearTimerId: number | null = null;
    private menuCloseTimerId: number | null = null;
    private cooldownTimerId: number | null = null;
    private overstimWakeAt = 0;
    private fxTimerIds: Set<number> = new Set();

    private bubbleVisible = false;
    private lastSpokenLine = "";
    private lastBubbleEndAt = 0;
    private grabSpoken = false;
    private followDeadline = 0;
    private followLocked = false;
    private autoFollowSuppressUntil = 0;
    private pointerDownWasFollowing = false;
    private menuWasFollowing = false;
    private recentPetTimes: number[] = [];
    private sleepProtectedUntil = 0;
    private isOverstimulated = false;

    private dragActive = false;
    private dragMoved = false;
    private dragStartX = 0;
    private dragStartY = 0;
    private dragOffsetX = 0;
    private dragOffsetY = 0;
    private activePointerId: number | null = null;
    private activeDragState: PetStateName = "getting_dragged_up";
    private lastDragClientX = 0;
    private currentStateName: PetStateName = "idle";
    private currentSrc = "";

    private menuOpen = false;
    private holdSlideActive = false;
    private highlightedNode: RadialButtonElement | null = null;
    private radialLabelEl: HTMLDivElement | null = null;
    private preloadedForBase = "";

    constructor() {
        document.getElementById("vc-rei-pet")?.remove();

        const root = document.createElement("div");
        root.id = "vc-rei-pet";
        root.className = "vc-rei-pet";
        root.setAttribute("role", "img");
        root.setAttribute("aria-label", "Rei Ayanami pet");
        root.style.setProperty("--rei-scale", String(this.scale));

        const shadow = document.createElement("div");
        shadow.className = "vc-rei-pet-shadow";
        shadow.setAttribute("aria-hidden", "true");

        const holdRing = document.createElement("div");
        holdRing.className = "vc-rei-hold-ring";
        holdRing.setAttribute("aria-hidden", "true");
        holdRing.hidden = true;

        const sprite = document.createElement("img");
        sprite.className = "vc-rei-pet-sprite";
        sprite.alt = "";
        sprite.draggable = false;

        const fxLayer = document.createElement("div");
        fxLayer.className = "vc-rei-pet-fx";
        fxLayer.setAttribute("aria-hidden", "true");

        const cooldownEl = document.createElement("div");
        cooldownEl.className = "vc-rei-pet-cooldown";
        cooldownEl.setAttribute("role", "status");
        cooldownEl.setAttribute("aria-live", "off");
        cooldownEl.hidden = true;

        const bubble = document.createElement("div");
        bubble.className = "vc-rei-pet-bubble";
        bubble.setAttribute("role", "status");
        bubble.setAttribute("aria-live", "polite");
        bubble.hidden = true;

        const radialMenu = document.createElement("div");
        radialMenu.className = "vc-rei-radial-menu";
        radialMenu.setAttribute("role", "menu");
        radialMenu.hidden = true;

        root.append(shadow, holdRing, sprite, fxLayer, cooldownEl, bubble, radialMenu);
        document.body.appendChild(root);

        this.root = root;
        this.holdRing = holdRing;
        this.sprite = sprite;
        this.cooldownEl = cooldownEl;
        this.bubble = bubble;
        this.fxLayer = fxLayer;
        this.radialMenu = radialMenu;

        this.preloadSprites();
        this.bindListeners();
        this.pickInitialPosition();
        this.enterIdle("south");

        if (this.speechEnabled) {
            this.greetTimerId = window.setTimeout(() => {
                this.greetTimerId = null;
                if (!this.destroyed && this.speechEnabled) {
                    this.say(this.getGreetingPool(), { force: true });
                }
            }, 1100);
            this.scheduleAmbientSpeech();
        }
    }

    private getSpriteBase(): string {
        return sanitizeBaseUrl(settings.store.spriteBaseUrl);
    }

    private spriteUrl(relPath: string): string {
        return `${this.getSpriteBase()}/${relPath}`;
    }

    private getSpeedMultiplier(): number {
        return clamp(Number(settings.store.speed) || 1, 0.25, 3);
    }

    private preloadSprites(): void {
        const base = this.getSpriteBase();
        if (this.preloadedForBase === base) return;
        this.preloadedForBase = base;
        for (const state of STATES) {
            for (const d of DIRS) {
                const img = new Image();
                img.src = `${base}/${state}/${d}.png`;
            }
        }
        for (const food of FOODS) {
            const img = new Image();
            img.src = `${base}/foods/${food.id}.png`;
        }
    }

    public refreshSprites(): void {
        this.preloadedForBase = "";
        this.preloadSprites();
        this.currentSrc = "";
        this.setSprite(this.currentStateName, this.dir, this.sprite.classList.contains("is-stepping"));
    }

    public setScale(nextScale: number): void {
        this.scale = clamp(Number(nextScale) || 1, 0.5, 2.5);
        this.root.style.setProperty("--rei-scale", String(this.scale));
        this.applyTransform();
    }

    public clearOverstimulation(): void {
        this.setOverstimulated(false);
    }

    public setSpeechEnabled(nextSpeech: boolean): void {
        const flag = Boolean(nextSpeech);
        if (flag === this.speechEnabled) return;
        this.speechEnabled = flag;
        if (!flag) {
            if (this.greetTimerId !== null) {
                window.clearTimeout(this.greetTimerId);
                this.greetTimerId = null;
            }
            if (this.ambientTimerId !== null) {
                window.clearTimeout(this.ambientTimerId);
                this.ambientTimerId = null;
            }
            this.clearDragQuipTimer();
            this.hideBubble(true);
        } else if (!this.destroyed) {
            this.scheduleAmbientSpeech();
        }
    }

    public destroy(): void {
        this.destroyed = true;
        this.closeRadialMenu(true);
        this.clearStateTimers();
        this.stopLoop();
        if (this.greetTimerId !== null) {
            window.clearTimeout(this.greetTimerId);
            this.greetTimerId = null;
        }
        if (this.ambientTimerId !== null) {
            window.clearTimeout(this.ambientTimerId);
            this.ambientTimerId = null;
        }
        for (const id of this.fxTimerIds) window.clearTimeout(id);
        this.fxTimerIds.clear();
        this.hideCooldown();
        this.hideBubble(true);
        this.unbindListeners();
        this.root.remove();
    }

    private stopCooldownTimer(): void {
        if (this.cooldownTimerId !== null) {
            window.clearInterval(this.cooldownTimerId);
            this.cooldownTimerId = null;
        }
        this.overstimWakeAt = 0;
    }

    private updateCooldownPlacement(): void {
        if (this.x < 100) this.cooldownEl.dataset.align = "left";
        else if (this.x > window.innerWidth - 100) this.cooldownEl.dataset.align = "right";
        else this.cooldownEl.dataset.align = "center";

        this.cooldownEl.dataset.pos = this.y < 115 ? "below" : "above";
    }

    private showCooldown(text: string): void {
        this.cooldownEl.textContent = text;
        this.updateCooldownPlacement();
        this.cooldownEl.hidden = false;
        this.cooldownEl.classList.add("is-visible");
    }

    private hideCooldown(): void {
        this.stopCooldownTimer();
        this.cooldownEl.classList.remove("is-visible");
        this.cooldownEl.hidden = true;
        this.cooldownEl.textContent = "";
    }

    private startCooldownCountdown(durationMs: number): void {
        this.stopCooldownTimer();
        this.overstimWakeAt = Date.now() + durationMs;
        const render = () => {
            if (this.destroyed || !this.isOverstimulated) {
                this.hideCooldown();
                return;
            }
            const secs = Math.max(1, Math.ceil((this.overstimWakeAt - Date.now()) / 1000));
            this.showCooldown(`zZ ${secs}s`);
        };
        render();
        this.cooldownTimerId = window.setInterval(render, 250);
    }

    private setOverstimulated(active: boolean): void {
        const next = Boolean(active);
        if (!next) this.hideCooldown();
        if (next === this.isOverstimulated) return;
        this.isOverstimulated = next;
        this.root.classList.toggle("is-overstimulated", next);
    }

    private clampPosition(px: number, py: number): { x: number; y: number } {
        const maxX = Math.max(EDGE_MARGIN, window.innerWidth - EDGE_MARGIN);
        const maxY = Math.max(EDGE_MARGIN, window.innerHeight - EDGE_MARGIN);
        return {
            x: clamp(px, Math.min(EDGE_MARGIN, maxX), maxX),
            y: clamp(py, Math.min(EDGE_MARGIN, maxY), maxY),
        };
    }

    private vectorToDir(dx: number, dy: number): PetDir {
        if (dx === 0 && dy === 0) return this.dir;
        const angle = Math.atan2(dy, dx);
        const norm = (angle / (Math.PI / 4) + 8) % 8;
        const idx = Math.round(norm) % 8;
        return DIRS[idx];
    }

    private setSprite(stateName: PetStateName, direction: PetDir, stepping = false): void {
        this.currentStateName = stateName;
        const nextSrc = this.spriteUrl(`${stateName}/${direction}.png`);
        if (this.currentSrc !== nextSrc) {
            this.currentSrc = nextSrc;
            this.sprite.src = nextSrc;
        }
        this.sprite.classList.toggle("is-stepping", stepping);
        this.sprite.classList.toggle("is-drag-pose", DRAG_STATES.includes(stateName));
    }

    private updateBubblePlacement(): void {
        if (this.x < 130) this.bubble.dataset.align = "left";
        else if (this.x > window.innerWidth - 130) this.bubble.dataset.align = "right";
        else this.bubble.dataset.align = "center";

        this.bubble.dataset.pos = this.y < 115 ? "below" : "above";
    }

    private updateMenuPlacement(): void {
        let shiftX = "";
        let shiftY = "";
        if (this.x < 140) shiftX = "right";
        else if (this.x > window.innerWidth - 140) shiftX = "left";
        if (this.y < 140) shiftY = "down";
        else if (this.y > window.innerHeight - 140) shiftY = "up";

        if (shiftX) this.radialMenu.dataset.shiftX = shiftX;
        else delete this.radialMenu.dataset.shiftX;
        if (shiftY) this.radialMenu.dataset.shiftY = shiftY;
        else delete this.radialMenu.dataset.shiftY;
    }

    private hideBubble(immediate = false): void {
        if (this.bubbleHideTimerId !== null) {
            window.clearTimeout(this.bubbleHideTimerId);
            this.bubbleHideTimerId = null;
        }
        if (this.bubbleClearTimerId !== null) {
            window.clearTimeout(this.bubbleClearTimerId);
            this.bubbleClearTimerId = null;
        }
        this.bubble.classList.remove("is-visible");
        if (immediate) {
            this.bubble.hidden = true;
            this.bubbleVisible = false;
            return;
        }
        this.bubbleClearTimerId = window.setTimeout(() => {
            this.bubbleClearTimerId = null;
            this.bubble.hidden = true;
            this.bubbleVisible = false;
            this.lastBubbleEndAt = Date.now();
        }, 190);
    }

    private say(pool: readonly string[], options: { force?: boolean; chance?: number } = {}): void {
        const { force = false, chance = 1 } = options;
        if (this.destroyed || !this.speechEnabled || pool.length === 0) return;
        if (!force) {
            if (Math.random() > chance) return;
            if (this.bubbleVisible) return;
            if (this.lastBubbleEndAt > 0 && Date.now() - this.lastBubbleEndAt < AUTO_SPEECH_COOLDOWN_MS) return;
        }

        let line = pick(pool);
        if (pool.length > 1 && line === this.lastSpokenLine) {
            line = pool[(pool.indexOf(line) + 1) % pool.length];
        }
        this.lastSpokenLine = line;

        if (this.bubbleHideTimerId !== null) {
            window.clearTimeout(this.bubbleHideTimerId);
            this.bubbleHideTimerId = null;
        }
        if (this.bubbleClearTimerId !== null) {
            window.clearTimeout(this.bubbleClearTimerId);
            this.bubbleClearTimerId = null;
        }

        this.bubble.textContent = line;
        this.updateBubblePlacement();
        this.bubble.hidden = false;
        this.bubbleVisible = true;
        this.bubble.classList.remove("is-visible");

        window.requestAnimationFrame(() => {
            if (this.destroyed || !this.speechEnabled || !this.bubbleVisible) return;
            this.bubble.classList.add("is-visible");
        });

        const holdMs = clamp(1900 + line.length * 55, 2400, 4200);
        this.bubbleHideTimerId = window.setTimeout(() => {
            this.bubbleHideTimerId = null;
            this.hideBubble(false);
        }, holdMs);
    }

    private scheduleAmbientSpeech(): void {
        if (this.ambientTimerId !== null) {
            window.clearTimeout(this.ambientTimerId);
            this.ambientTimerId = null;
        }
        if (this.destroyed || !this.speechEnabled) return;

        this.ambientTimerId = window.setTimeout(() => {
            this.ambientTimerId = null;
            if (this.destroyed || !this.speechEnabled) return;
            if ((this.mode === "idle" || this.mode === "wander" || this.mode === "sit") && !this.bubbleVisible && !this.menuOpen) {
                this.say(LINES.ambient, { chance: 1 });
            }
            this.scheduleAmbientSpeech();
        }, rand(14000, 26000));
    }

    private getGreetingPool(): readonly string[] {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) return LINES.greetMorning;
        if (hour >= 12 && hour < 18) return LINES.greetDay;
        if (hour >= 18 && hour < 23) return LINES.greetEvening;
        return LINES.greetNight;
    }

    private applyTransform(): void {
        const half = (BASE_SPRITE_SIZE * this.scale) / 2;
        const tx = Math.round(this.x - half);
        const ty = Math.round(this.y - half);
        this.root.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        if (this.isOverstimulated) this.updateCooldownPlacement();
        if (this.bubbleVisible) this.updateBubblePlacement();
        if (this.menuOpen) this.updateMenuPlacement();
    }

    private clearDragQuipTimer(): void {
        if (this.dragQuipTimerId !== null) {
            window.clearTimeout(this.dragQuipTimerId);
            this.dragQuipTimerId = null;
        }
    }

    private clearDragPoseTimers(): void {
        if (this.dragSettleTimerId !== null) {
            window.clearTimeout(this.dragSettleTimerId);
            this.dragSettleTimerId = null;
        }
        if (this.dragPoseSwapTimerId !== null) {
            window.clearTimeout(this.dragPoseSwapTimerId);
            this.dragPoseSwapTimerId = null;
        }
    }

    private clearHoldTimers(): void {
        if (this.holdRingTimerId !== null) {
            window.clearTimeout(this.holdRingTimerId);
            this.holdRingTimerId = null;
        }
        if (this.holdMenuTimerId !== null) {
            window.clearTimeout(this.holdMenuTimerId);
            this.holdMenuTimerId = null;
        }
        this.holdRing.hidden = true;
    }

    private clearFeedTimers(): void {
        for (const id of this.feedTimerIds) window.clearTimeout(id);
        this.feedTimerIds = [];
        this.sprite.classList.remove("is-munching", "is-refusing");
        const strayFood = this.fxLayer.querySelectorAll(".vc-rei-fx-food");
        for (const node of strayFood) node.remove();
    }

    private clearStateTimers(): void {
        if (this.stateTimerId !== null) {
            window.clearTimeout(this.stateTimerId);
            this.stateTimerId = null;
        }
        if (this.glanceTimerId !== null) {
            window.clearTimeout(this.glanceTimerId);
            this.glanceTimerId = null;
        }
        if (this.zzzInitTimerId !== null) {
            window.clearTimeout(this.zzzInitTimerId);
            this.zzzInitTimerId = null;
        }
        if (this.zzzTimerId !== null) {
            window.clearInterval(this.zzzTimerId);
            this.zzzTimerId = null;
        }
        if (this.refuseResetTimerId !== null) {
            window.clearTimeout(this.refuseResetTimerId);
            this.refuseResetTimerId = null;
        }
        this.clearDragQuipTimer();
        this.clearDragPoseTimers();
        this.clearHoldTimers();
        this.clearFeedTimers();
    }

    private stopLoop(): void {
        if (this.rafId !== null) {
            window.cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        this.lastFrameAt = 0;
    }

    private startLoop(): void {
        if (this.rafId !== null || this.destroyed) return;
        this.lastFrameAt = performance.now();
        this.rafId = window.requestAnimationFrame(this.onFrame);
    }

    private spawnFx(className: string, text: string, durationMs: number): void {
        const node = document.createElement("span");
        node.className = className;
        node.textContent = text;
        this.fxLayer.appendChild(node);
        let cleaned = false;
        let timerId = 0;
        const cleanup = () => {
            if (cleaned) return;
            cleaned = true;
            this.fxTimerIds.delete(timerId);
            node.remove();
        };
        node.addEventListener("animationend", cleanup, { once: true });
        timerId = window.setTimeout(cleanup, durationMs);
        this.fxTimerIds.add(timerId);
    }

    private createSvgIcon(paths: Array<[string, Record<string, string>]>, size = 16): SVGSVGElement {
        const ns = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", String(size));
        svg.setAttribute("height", String(size));
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1.9");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
        for (const [tag, attrs] of paths) {
            const el = document.createElementNS(ns, tag);
            for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
            svg.appendChild(el);
        }
        return svg;
    }

    private setRadialLabel(text: string): void {
        if (!this.radialLabelEl) return;
        if (text) {
            this.radialLabelEl.textContent = text;
            this.radialLabelEl.classList.add("is-visible");
        } else {
            this.radialLabelEl.classList.remove("is-visible");
        }
    }

    private clearHighlightedNode(): void {
        if (this.highlightedNode) {
            this.highlightedNode.classList.remove("is-highlighted");
            this.highlightedNode = null;
        }
    }

    private closeRadialMenu(immediate = false): void {
        if (this.menuCloseTimerId !== null) {
            window.clearTimeout(this.menuCloseTimerId);
            this.menuCloseTimerId = null;
        }
        const wasOpen = this.menuOpen;
        this.menuOpen = false;
        this.holdSlideActive = false;
        this.clearHighlightedNode();
        this.radialLabelEl = null;
        this.radialMenu.classList.remove("is-open");

        if (immediate || !wasOpen) {
            this.radialMenu.hidden = true;
            this.radialMenu.textContent = "";
            this.root.classList.remove("is-menu-open");
            return;
        }

        this.menuCloseTimerId = window.setTimeout(() => {
            this.menuCloseTimerId = null;
            if (this.menuOpen || this.destroyed) return;
            this.radialMenu.hidden = true;
            this.radialMenu.textContent = "";
            this.root.classList.remove("is-menu-open");
        }, 170);
    }

    private openRadialMenu(tier: "main" | "food" = "main"): void {
        if (this.destroyed) return;
        if (this.menuCloseTimerId !== null) {
            window.clearTimeout(this.menuCloseTimerId);
            this.menuCloseTimerId = null;
        }
        if (this.mode !== "menu") {
            this.menuWasFollowing = this.followLocked || this.mode === "follow" || this.pointerDownWasFollowing;
            this.pointerDownWasFollowing = false;
        }
        this.clearStateTimers();
        this.stopLoop();
        this.hideBubble(true);

        this.menuOpen = true;
        this.mode = "menu";
        this.root.dataset.state = "menu";
        this.root.classList.add("is-menu-open");
        this.dir = "south";
        this.setSprite("idle", "south", false);

        this.clearHighlightedNode();
        this.radialMenu.textContent = "";
        this.radialMenu.hidden = false;
        this.radialMenu.classList.remove("is-open");
        this.updateMenuPlacement();

        const haloEl = document.createElement("div");
        haloEl.className = tier === "food" ? "vc-rei-radial-halo is-food-tier" : "vc-rei-radial-halo";
        haloEl.setAttribute("aria-hidden", "true");
        this.radialMenu.appendChild(haloEl);

        const labelEl = document.createElement("div");
        labelEl.className = tier === "food" ? "vc-rei-radial-label is-food-tier" : "vc-rei-radial-label";
        this.radialLabelEl = labelEl;

        const petCountEl = document.createElement("div");
        petCountEl.className = tier === "food" ? "vc-rei-radial-pet-count is-food-tier" : "vc-rei-radial-pet-count";
        petCountEl.setAttribute("aria-label", "Total pets given");
        const countHeart = this.createSvgIcon(
            [["path", { d: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" }]],
            12
        );
        const countNum = Math.max(0, Math.floor(Number(settings.store.petCount) || 0));
        const countText = document.createElement("span");
        countText.textContent = `${countNum} ${countNum === 1 ? "pet" : "pets"}`;
        petCountEl.append(countHeart, countText);

        const makeNode = (
            cls: string,
            label: string,
            onActivate: () => void,
            contentNode: Node,
            extraClass = ""
        ): RadialButtonElement => {
            const btn = document.createElement("button") as RadialButtonElement;
            btn.type = "button";
            btn.className = `vc-rei-radial-node ${cls} ${extraClass}`.trim();
            btn.setAttribute("role", "menuitem");
            btn.setAttribute("aria-label", label);
            btn.dataset.label = label;
            btn.appendChild(contentNode);
            btn.addEventListener("pointerenter", () => this.setRadialLabel(label));
            btn.addEventListener("pointerleave", () => this.setRadialLabel(""));
            btn.addEventListener("focus", () => this.setRadialLabel(label));
            btn.addEventListener("blur", () => this.setRadialLabel(""));
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                onActivate();
            });
            btn._onRadialActivate = onActivate;
            return btn;
        };

        if (tier === "main") {
            const ramenImg = document.createElement("img");
            ramenImg.className = "vc-rei-radial-food-img";
            ramenImg.src = this.spriteUrl("foods/ramen.png");
            ramenImg.alt = "";
            ramenImg.draggable = false;

            const heartSvg = this.createSvgIcon([
                ["path", { d: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" }],
            ]);
            const talkSvg = this.createSvgIcon([
                ["path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" }],
            ]);
            const zzzSpan = document.createElement("span");
            zzzSpan.textContent = "zZ";
            const sitSvg = this.createSvgIcon([
                ["circle", { cx: "12", cy: "6", r: "2.5" }],
                ["path", { d: "M12 9v5l4 2v4" }],
                ["path", { d: "M8 15h4" }],
            ]);
            const followSvg = this.menuWasFollowing
                ? this.createSvgIcon(
                    [["rect", { x: "6", y: "6", width: "12", height: "12", rx: "2" }]],
                    14
                )
                : this.createSvgIcon(
                    [["polygon", { points: "3 11 22 2 13 21 11 13 3 11" }]],
                    15
                );

            const items = [
                makeNode("radial-6-0", "Feed", () => this.openRadialMenu("food"), ramenImg),
                makeNode("radial-6-1", "Pet", () => { this.closeRadialMenu(); this.triggerPet(); }, heartSvg, "vc-rei-radial-node-heart"),
                makeNode("radial-6-2", "Talk", () => { this.closeRadialMenu(); this.enterIdle("south"); this.say(LINES.ambient, { force: true }); }, talkSvg),
                makeNode("radial-6-3", "Sleep", () => { this.followLocked = false; this.closeRadialMenu(); this.enterSleep(); }, zzzSpan, "vc-rei-radial-node-zzz"),
                makeNode("radial-6-4", "Sit", () => {
                    this.followLocked = false;
                    this.autoFollowSuppressUntil = Date.now() + MANUAL_SIT_DURATION_MS;
                    this.closeRadialMenu();
                    this.enterSit(MANUAL_SIT_DURATION_MS);
                }, sitSvg),
                this.menuWasFollowing
                    ? makeNode(
                        "radial-6-5",
                        "Stop Follow",
                        () => {
                            this.followLocked = false;
                            this.autoFollowSuppressUntil = Date.now() + 10000;
                            this.closeRadialMenu();
                            this.enterIdle("south");
                            this.say(LINES.stopFollow, { force: true });
                        },
                        followSvg,
                        "vc-rei-radial-node-active"
                    )
                    : makeNode(
                        "radial-6-5",
                        "Follow",
                        () => {
                            this.followLocked = true;
                            this.autoFollowSuppressUntil = 0;
                            this.closeRadialMenu();
                            this.enterFollow({ persistent: true });
                        },
                        followSvg
                    ),
            ];
            for (const n of items) this.radialMenu.appendChild(n);

            const closeBtn = document.createElement("button") as RadialButtonElement;
            closeBtn.type = "button";
            closeBtn.className = "vc-rei-radial-center";
            closeBtn.setAttribute("aria-label", "Close menu");
            closeBtn.textContent = "×";
            closeBtn._onRadialActivate = () => {
                this.closeRadialMenu();
                this.enterIdle("south");
            };
            closeBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                closeBtn._onRadialActivate?.();
            });
            closeBtn.addEventListener("pointerenter", () => this.setRadialLabel("Close"));
            closeBtn.addEventListener("pointerleave", () => this.setRadialLabel(""));
            this.radialMenu.appendChild(closeBtn);
        } else {
            FOODS.forEach((food, idx) => {
                const img = document.createElement("img");
                img.className = "vc-rei-radial-food-img";
                img.src = this.spriteUrl(`foods/${food.id}.png`);
                img.alt = "";
                img.draggable = false;
                this.radialMenu.appendChild(
                    makeNode(`radial-9-${idx}`, food.name, () => this.feedRei(food), img)
                );
            });

            const backBtn = document.createElement("button") as RadialButtonElement;
            backBtn.type = "button";
            backBtn.className = "vc-rei-radial-center";
            backBtn.setAttribute("aria-label", "Back");
            backBtn.textContent = "←";
            backBtn._onRadialActivate = () => this.openRadialMenu("main");
            backBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                this.openRadialMenu("main");
            });
            backBtn.addEventListener("pointerenter", () => this.setRadialLabel("Back"));
            backBtn.addEventListener("pointerleave", () => this.setRadialLabel(""));
            this.radialMenu.appendChild(backBtn);
        }

        this.radialMenu.appendChild(petCountEl);
        this.radialMenu.appendChild(labelEl);

        // Commit collapsed starting geometry before adding .is-open so the spring bloom always plays
        void this.radialMenu.offsetWidth;
        if (this.menuOpen) this.radialMenu.classList.add("is-open");
    }

    private feedRei(food: FoodItem): void {
        this.closeRadialMenu();
        this.clearStateTimers();
        this.stopLoop();
        this.hideBubble(true);

        this.mode = "eat";
        this.root.dataset.state = "eating";
        this.dir = "south";
        this.setSprite("sitting_down", "south", false);

        const foodImg = document.createElement("img");
        foodImg.className = "vc-rei-fx-food";
        foodImg.src = this.spriteUrl(`foods/${food.id}.png`);
        foodImg.alt = food.name;
        foodImg.draggable = false;
        this.fxLayer.appendChild(foodImg);

        if (food.isMeat) {
            this.sprite.classList.add("is-refusing");
            this.say(food.lines, { force: true });
            this.feedTimerIds.push(window.setTimeout(() => foodImg.classList.add("is-rejected"), 280));
            this.feedTimerIds.push(window.setTimeout(() => {
                this.sprite.classList.remove("is-refusing");
                foodImg.remove();
                this.enterIdle("south");
            }, 1500));
            return;
        }

        this.sprite.classList.add("is-munching");
        this.say(food.lines, { force: true });

        const stagePrefix = food.isDrink ? "sip" : "bite";
        const fxClass = food.isDrink ? "vc-rei-fx-lcl" : "vc-rei-fx-sparkle";
        const fxGlyphA = food.isDrink ? "°" : "✦";
        const fxGlyphB = food.isDrink ? "○" : "✦";

        this.feedTimerIds.push(window.setTimeout(() => {
            foodImg.classList.add(`${stagePrefix}-1`);
            this.spawnFx(fxClass, fxGlyphA, 700);
        }, 320));
        this.feedTimerIds.push(window.setTimeout(() => {
            foodImg.classList.add(`${stagePrefix}-2`);
            this.spawnFx(fxClass, fxGlyphB, 700);
        }, 680));
        this.feedTimerIds.push(window.setTimeout(() => {
            foodImg.classList.add(`${stagePrefix}-3`);
            if (food.favorite) this.spawnFx("vc-rei-fx-heart", "♥", 950);
            else this.spawnFx(fxClass, fxGlyphA, 700);
        }, 1040));
        this.feedTimerIds.push(window.setTimeout(() => {
            this.sprite.classList.remove("is-munching");
            foodImg.remove();
            this.enterSit();
        }, 1450));
    }

    private pickInitialPosition(): void {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const px = rand(Math.min(vw - 120, Math.max(EDGE_MARGIN + 20, vw * 0.72)), Math.max(EDGE_MARGIN + 40, vw - EDGE_MARGIN - 24));
        const py = rand(Math.max(EDGE_MARGIN + 60, vh * 0.65), Math.max(EDGE_MARGIN + 80, vh - EDGE_MARGIN - 40));
        const clamped = this.clampPosition(px, py);
        this.x = clamped.x;
        this.y = clamped.y;
        this.applyTransform();
    }

    private pickWanderTarget(): { x: number; y: number } {
        const minX = EDGE_MARGIN;
        const maxX = Math.max(minX, window.innerWidth - EDGE_MARGIN);
        const minY = EDGE_MARGIN;
        const maxY = Math.max(minY, window.innerHeight - EDGE_MARGIN);

        for (let i = 0; i < 8; i++) {
            const dist = rand(120, 420);
            const angle = rand(0, Math.PI * 2);
            const nx = clamp(this.x + Math.cos(angle) * dist, minX, maxX);
            const ny = clamp(this.y + Math.sin(angle) * dist, minY, maxY);
            if (Math.hypot(nx - this.x, ny - this.y) >= 85) {
                return { x: nx, y: ny };
            }
        }
        return { x: rand(minX, maxX), y: rand(minY, maxY) };
    }

    private pickRetreatTarget(): { x: number; y: number } {
        const pad = EDGE_MARGIN + 24;
        const minX = Math.min(pad, window.innerWidth / 2);
        const maxX = Math.max(minX, window.innerWidth - pad);
        const minY = Math.min(pad, window.innerHeight / 2);
        const maxY = Math.max(minY, window.innerHeight - pad);

        const candidates = [
            { x: minX, y: maxY },
            { x: maxX, y: maxY },
            { x: minX, y: minY },
            { x: maxX, y: minY },
        ];
        if (this.mouseX >= 0 && this.mouseY >= 0) {
            candidates.push({
                x: clamp(window.innerWidth - this.mouseX, minX, maxX),
                y: clamp(window.innerHeight - this.mouseY, minY, maxY),
            });
        }
        const scored = candidates.map((pt) => {
            const distSelf = Math.hypot(pt.x - this.x, pt.y - this.y);
            const distCursor = this.mouseX >= 0 && this.mouseY >= 0
                ? Math.hypot(pt.x - this.mouseX, pt.y - this.mouseY)
                : distSelf;
            return { pt, score: distCursor * 0.65 + distSelf * 0.35 };
        });
        scored.sort((a, b) => b.score - a.score);
        const chosen = pick(scored.slice(0, 2)).pt;
        return this.clampPosition(chosen.x + rand(-24, 24), chosen.y + rand(-18, 18));
    }

    private mouseRecentlyActive(withinMs: number): boolean {
        return this.lastMouseMoveAt > 0 && Date.now() - this.lastMouseMoveAt <= withinMs;
    }

    private distToMouse(): number {
        if (this.mouseX < 0 || this.mouseY < 0) return Infinity;
        return Math.hypot(this.mouseX - this.x, this.mouseY - this.y);
    }

    private chooseSleepDir(): PetDir {
        if (this.dir.includes("west")) return pick(SLEEP_LEFT_DIRS);
        if (this.dir.includes("east")) return pick(SLEEP_RIGHT_DIRS);
        return pick([...SLEEP_LEFT_DIRS, ...SLEEP_RIGHT_DIRS]);
    }

    private chooseAdjacentDir(current: PetDir): PetDir {
        const idx = DIRS.indexOf(current);
        if (idx === -1) return pick(FRONT_DIRS);
        return DIRS[(idx + (Math.random() < 0.5 ? -1 : 1) + 8) % 8];
    }

    private enterIdle(preferDir?: PetDir): void {
        if (this.destroyed) return;
        this.clearStateTimers();
        this.stopLoop();
        this.mode = "idle";
        this.root.dataset.state = "idle";
        if (preferDir) this.dir = preferDir;
        else if (!FRONT_DIRS.includes(this.dir) && Math.random() < 0.65) this.dir = pick(FRONT_DIRS);
        this.setSprite("idle", this.dir, false);

        this.glanceTimerId = window.setTimeout(() => {
            if (this.destroyed || this.mode !== "idle") return;
            this.dir = Math.random() < 0.6 ? pick(FRONT_DIRS) : this.chooseAdjacentDir(this.dir);
            this.setSprite("idle", this.dir, false);
        }, rand(900, 2000));

        if (this.followLocked) return;

        this.stateTimerId = window.setTimeout(() => {
            if (this.destroyed || this.mode !== "idle") return;
            const roll = Math.random();
            const canAutoFollow = settings.store.followCursor && Date.now() >= this.autoFollowSuppressUntil;
            if (canAutoFollow && this.mouseRecentlyActive(2500) && this.distToMouse() > 75) {
                if (roll < 0.5) this.enterFollow();
                else if (roll < 0.8) this.enterWander();
                else this.enterSit();
            } else {
                if (roll < 0.42) this.enterWander();
                else if (roll < 0.78) this.enterSit();
                else this.enterSit(1200, () => this.enterSleep());
            }
        }, rand(2200, 5500));
    }

    private enterWander(): void {
        if (this.destroyed) return;
        this.clearStateTimers();
        this.mode = "wander";
        this.root.dataset.state = "walking";
        const next = this.pickWanderTarget();
        this.targetX = next.x;
        this.targetY = next.y;
        this.dir = this.vectorToDir(this.targetX - this.x, this.targetY - this.y);
        this.stepAccumMs = 0;
        this.stepPhase = true;
        this.setSprite("walking", this.dir, true);
        this.startLoop();
    }

    private enterFollow(options: { persistent?: boolean; silent?: boolean } = {}): void {
        if (this.destroyed) return;
        const { persistent = false, silent = false } = options;
        if (!persistent && (!settings.store.followCursor || this.mouseX < 0 || this.mouseY < 0)) {
            this.enterWander();
            return;
        }
        if (persistent && (this.mouseX < 0 || this.mouseY < 0)) {
            this.enterIdle("south");
            if (!silent) this.say(LINES.follow, { chance: 0.85 });
            return;
        }
        this.clearStateTimers();
        this.mode = "follow";
        this.root.dataset.state = "walking";
        this.followDeadline = persistent ? Infinity : Date.now() + rand(4000, 9000);
        this.dir = this.vectorToDir(this.mouseX - this.x, this.mouseY - this.y);
        this.stepAccumMs = 0;
        this.stepPhase = true;
        this.setSprite("walking", this.dir, true);
        if (!silent) this.say(LINES.follow, { chance: persistent ? 0.85 : 0.45 });
        this.startLoop();
    }

    private enterSit(customDurationMs?: number, onComplete?: () => void): void {
        if (this.destroyed) return;
        this.clearStateTimers();
        this.stopLoop();
        this.mode = "sit";
        this.root.dataset.state = "sitting";
        if (!SIT_DIRS.includes(this.dir)) this.dir = pick(FRONT_DIRS);
        this.setSprite("sitting_down", this.dir, false);
        if (!onComplete) {
            this.say(LINES.sit, customDurationMs === MANUAL_SIT_DURATION_MS ? { force: true } : { chance: 0.4 });
        }

        const duration = typeof customDurationMs === "number" ? customDurationMs : rand(5000, 11000);
        this.stateTimerId = window.setTimeout(() => {
            if (this.destroyed || this.mode !== "sit") return;
            if (onComplete) {
                onComplete();
                return;
            }
            const roll = Math.random();
            const canAutoFollow = settings.store.followCursor && Date.now() >= this.autoFollowSuppressUntil;
            if (roll < 0.45) this.enterSleep();
            else if (roll < 0.8) this.enterWander();
            else if (canAutoFollow && this.mouseRecentlyActive(2500) && this.distToMouse() > 80) {
                this.enterFollow();
            } else this.enterIdle();
        }, duration);
    }

    private enterOverstimulated(): void {
        this.closeRadialMenu(true);
        this.clearStateTimers();
        this.stopLoop();
        this.recentPetTimes = [];
        this.followLocked = false;
        this.setOverstimulated(true);
        this.showCooldown("Resting…");

        this.mode = "retreat";
        this.root.dataset.state = "retreat";
        this.spawnFx("vc-rei-fx-overstim", "...!", 1000);
        this.sprite.classList.add("is-refusing");
        this.refuseResetTimerId = window.setTimeout(() => {
            this.refuseResetTimerId = null;
            this.sprite.classList.remove("is-refusing");
        }, 420);
        this.say(LINES.overstim, { force: true });

        const target = this.pickRetreatTarget();
        this.targetX = target.x;
        this.targetY = target.y;
        this.dir = this.vectorToDir(this.targetX - this.x, this.targetY - this.y);
        this.stepAccumMs = 0;
        this.stepPhase = true;
        this.setSprite("walking", this.dir, true);
        this.startLoop();
    }

    private enterSleep(options: { deep?: boolean } = {}): void {
        if (this.destroyed) return;
        const { deep = false } = options;
        this.clearStateTimers();
        this.stopLoop();
        this.mode = "sleep";
        this.root.dataset.state = "sleeping";
        this.dir = this.chooseSleepDir();
        this.setSprite("sleeping", this.dir, false);
        if (deep) this.sleepProtectedUntil = Date.now() + 6000;
        else this.say(LINES.sleep, { chance: 0.55 });

        let zToggle = false;
        const emitZ = () => {
            if (this.destroyed || this.mode !== "sleep") return;
            zToggle = !zToggle;
            this.spawnFx("vc-rei-fx-zzz", zToggle ? "z" : "Z", 1800);
        };
        this.zzzInitTimerId = window.setTimeout(emitZ, 300);
        this.zzzTimerId = window.setInterval(emitZ, ZZZ_INTERVAL_MS);

        const duration = deep ? rand(14000, 24000) : rand(10000, 20000);
        if (deep && this.isOverstimulated) this.startCooldownCountdown(duration);
        this.stateTimerId = window.setTimeout(() => {
            if (this.destroyed || this.mode !== "sleep") return;
            if (this.isOverstimulated) this.setOverstimulated(false);
            this.say(LINES.wake, { chance: 0.6 });
            this.enterSit(1600, () => this.enterIdle("south"));
        }, duration);
    }

    private onFrame = (now: number): void => {
        this.rafId = null;
        if (this.destroyed || (this.mode !== "wander" && this.mode !== "follow" && this.mode !== "retreat")) return;

        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameAt) / 1000));
        this.lastFrameAt = now;
        const speedMul = this.getSpeedMultiplier();

        if (this.mode === "follow") {
            const dx = this.mouseX - this.x;
            const dy = this.mouseY - this.y;
            const dist = Math.hypot(dx, dy);

            if (this.followLocked) {
                if (dist <= FOLLOW_STOP_RADIUS) {
                    this.enterIdle(this.vectorToDir(dx, dy));
                    return;
                }
            } else if (!settings.store.followCursor || dist <= FOLLOW_STOP_RADIUS || Date.now() >= this.followDeadline || !this.mouseRecentlyActive(3000)) {
                this.enterIdle(this.vectorToDir(dx, dy));
                return;
            }
            const stepDist = Math.min(dist - FOLLOW_STOP_RADIUS + 4, FOLLOW_SPEED * speedMul * dt);
            const clamped = this.clampPosition(this.x + (dx / dist) * stepDist, this.y + (dy / dist) * stepDist);
            this.x = clamped.x;
            this.y = clamped.y;
            this.dir = this.vectorToDir(dx, dy);
        } else if (this.mode === "retreat") {
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            const dist = Math.hypot(dx, dy);

            if (dist <= 8) {
                const clamped = this.clampPosition(this.targetX, this.targetY);
                this.x = clamped.x;
                this.y = clamped.y;
                this.applyTransform();
                this.enterSit(550, () => this.enterSleep({ deep: true }));
                return;
            }
            const move = Math.min(dist, RETREAT_SPEED * speedMul * dt);
            const clamped = this.clampPosition(this.x + (dx / dist) * move, this.y + (dy / dist) * move);
            this.x = clamped.x;
            this.y = clamped.y;
            this.dir = this.vectorToDir(dx, dy);
        } else {
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            const dist = Math.hypot(dx, dy);

            if (dist <= 6) {
                const clamped = this.clampPosition(this.targetX, this.targetY);
                this.x = clamped.x;
                this.y = clamped.y;
                this.applyTransform();
                const roll = Math.random();
                if (roll < 0.48) this.enterIdle();
                else if (roll < 0.8) this.enterSit();
                else this.enterWander();
                return;
            }
            const move = Math.min(dist, WANDER_SPEED * speedMul * dt);
            const clamped = this.clampPosition(this.x + (dx / dist) * move, this.y + (dy / dist) * move);
            this.x = clamped.x;
            this.y = clamped.y;
            this.dir = this.vectorToDir(dx, dy);
        }

        this.stepAccumMs += dt * 1000 * speedMul;
        if (this.stepAccumMs >= STEP_INTERVAL_MS) {
            this.stepAccumMs -= STEP_INTERVAL_MS;
            this.stepPhase = !this.stepPhase;
        }

        this.setSprite(this.stepPhase ? "walking" : "idle", this.dir, this.stepPhase);
        this.applyTransform();
        this.rafId = window.requestAnimationFrame(this.onFrame);
    };

    private startDragReaction(): void {
        if (this.grabSpoken) return;
        this.grabSpoken = true;
        const isDollLine = Math.random() < 0.28 && this.lastSpokenLine !== "I am not a doll.";
        this.say(isDollLine ? ["I am not a doll."] : LINES.grab, { force: true });

        this.clearDragQuipTimer();
        this.dragQuipTimerId = window.setTimeout(() => {
            this.dragQuipTimerId = null;
            if (this.destroyed || !this.speechEnabled || !this.dragActive || !this.dragMoved) return;
            const midLine = Math.random() < 0.5 && this.lastSpokenLine !== "I am not a doll."
                ? ["I am not a doll."]
                : LINES.dragQuip;
            this.say(midLine, { force: true });
        }, 2800);
    }

    private scheduleDragPoseSwap(): void {
        if (this.dragPoseSwapTimerId !== null) {
            window.clearTimeout(this.dragPoseSwapTimerId);
            this.dragPoseSwapTimerId = null;
        }
        if (this.destroyed || !this.dragActive || !this.dragMoved) return;

        this.dragPoseSwapTimerId = window.setTimeout(() => {
            this.dragPoseSwapTimerId = null;
            if (this.destroyed || !this.dragActive || !this.dragMoved) return;
            if (Math.random() < 0.6) {
                const other = DRAG_STATES.find((s) => s !== this.activeDragState) ?? this.activeDragState;
                this.activeDragState = Math.random() < 0.8 ? other : pick(DRAG_STATES);
                this.setSprite(this.activeDragState, this.dir, false);
            }
            this.scheduleDragPoseSwap();
        }, rand(1800, 3200));
    }

    private beginActiveDrag(clientX: number): void {
        this.clearHoldTimers();
        this.dragMoved = true;
        this.root.classList.add("is-dragging");
        this.activeDragState = pick(DRAG_STATES);
        this.lastDragClientX = clientX;
        this.dir = "south";
        this.setSprite(this.activeDragState, this.dir, false);
        this.startDragReaction();
        this.scheduleDragPoseSwap();
    }

    private updateDragMove(clientX: number, clientY: number): void {
        const vx = clientX - this.lastDragClientX;
        this.lastDragClientX = clientX;

        if (vx > 10) this.dir = "east";
        else if (vx > 2) this.dir = "south-east";
        else if (vx < -10) this.dir = "west";
        else if (vx < -2) this.dir = "south-west";

        this.setSprite(this.activeDragState, this.dir, false);

        const clamped = this.clampPosition(clientX + this.dragOffsetX, clientY + this.dragOffsetY);
        this.x = clamped.x;
        this.y = clamped.y;
        this.applyTransform();

        if (this.dragSettleTimerId !== null) window.clearTimeout(this.dragSettleTimerId);
        this.dragSettleTimerId = window.setTimeout(() => {
            this.dragSettleTimerId = null;
            if (this.destroyed || !this.dragActive || !this.dragMoved) return;
            this.dir = "south";
            this.setSprite(this.activeDragState, "south", false);
        }, 160);
    }

    private updateHoldSlideHighlight(clientX: number, clientY: number): void {
        const elUnder = document.elementFromPoint(clientX, clientY);
        const candidate = elUnder?.closest(".vc-rei-radial-node, .vc-rei-radial-center") as RadialButtonElement | null;
        if (candidate && this.radialMenu.contains(candidate)) {
            if (this.highlightedNode !== candidate) {
                this.clearHighlightedNode();
                this.highlightedNode = candidate;
                candidate.classList.add("is-highlighted");
                this.setRadialLabel(candidate.dataset.label || candidate.getAttribute("aria-label") || "");
            }
        } else if (this.highlightedNode) {
            this.clearHighlightedNode();
            this.setRadialLabel("");
        }
    }

    private triggerPet(): void {
        if (this.isOverstimulated) {
            this.say(this.mode === "sleep" ? LINES.overstimSleep : LINES.retreatBusy, { force: true });
            return;
        }

        if (settings.store.overstimulation) {
            const now = Date.now();
            this.recentPetTimes = this.recentPetTimes.filter((t) => now - t <= OVERSTIM_WINDOW_MS);
            this.recentPetTimes.push(now);

            if (this.recentPetTimes.length >= OVERSTIM_TRIGGER_COUNT) {
                this.enterOverstimulated();
                return;
            }
            if (this.recentPetTimes.length >= OVERSTIM_WARN_COUNT) {
                settings.store.petCount = Math.max(0, Math.floor(Number(settings.store.petCount) || 0)) + 1;
                this.spawnFx("vc-rei-fx-heart", "♥", 950);
                this.say(LINES.overstimWarn, { force: true });
                this.enterIdle("south");
                return;
            }
        }

        settings.store.petCount = Math.max(0, Math.floor(Number(settings.store.petCount) || 0)) + 1;
        this.spawnFx("vc-rei-fx-heart", "♥", 950);
        this.say(LINES.pet, { force: true });
        this.enterIdle("south");
    }

    private onMouseMove = (e: MouseEvent): void => {
        if (this.destroyed) return;
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
        this.lastMouseMoveAt = Date.now();

        if (this.holdSlideActive) {
            this.updateHoldSlideHighlight(e.clientX, e.clientY);
            return;
        }

        if (this.dragActive) {
            const moved = Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY);
            if (moved > DRAG_THRESHOLD_PX && !this.dragMoved) this.beginActiveDrag(e.clientX);
            if (this.dragMoved) this.updateDragMove(e.clientX, e.clientY);
            return;
        }

        const dist = this.distToMouse();
        const prevDist = this.lastMouseDist;
        this.lastMouseDist = dist;

        if (this.mode === "menu" || this.mode === "eat" || this.mode === "retreat") return;

        if (this.mode === "sleep") {
            if (this.isOverstimulated || Date.now() < this.sleepProtectedUntil) return;
            if (dist < SLEEP_WAKE_DIST && prevDist >= SLEEP_WAKE_DIST) {
                this.say(LINES.wake, { chance: 0.6 });
                this.enterIdle(this.vectorToDir(this.mouseX - this.x, this.mouseY - this.y));
            }
            return;
        }

        if (this.followLocked) {
            if (this.mode === "idle" && dist > FOLLOW_STOP_RADIUS + 20) {
                this.enterFollow({ persistent: true, silent: true });
            }
            return;
        }

        if (settings.store.followCursor && Date.now() >= this.autoFollowSuppressUntil && dist > FOLLOW_TRIGGER_DIST) {
            if ((this.mode === "idle" || this.mode === "wander") && Math.random() < 0.08) this.enterFollow();
            else if (this.mode === "sit" && Math.random() < 0.025) this.enterFollow();
        }
    };

    private onPointerDown = (e: PointerEvent): void => {
        if (this.destroyed || e.button !== 0) return;
        if (e.target instanceof Node && this.radialMenu.contains(e.target)) return;
        e.stopPropagation();

        if (this.isOverstimulated) {
            this.say(this.mode === "sleep" ? LINES.overstimSleep : LINES.retreatBusy, { force: true });
            return;
        }
        if (this.menuOpen) this.closeRadialMenu();

        this.activePointerId = e.pointerId;
        this.pointerDownWasFollowing = this.followLocked || this.mode === "follow";
        this.dragActive = true;
        this.dragMoved = false;
        this.grabSpoken = false;
        this.holdSlideActive = false;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.lastDragClientX = e.clientX;
        this.dragOffsetX = this.x - e.clientX;
        this.dragOffsetY = this.y - e.clientY;

        try {
            this.root.setPointerCapture(e.pointerId);
        } catch {
            // ignore if capture unavailable
        }

        this.clearStateTimers();
        this.stopLoop();
        this.mode = "drag";
        this.root.dataset.state = "drag";

        this.holdRingTimerId = window.setTimeout(() => {
            this.holdRingTimerId = null;
            if (this.dragActive && !this.dragMoved) this.holdRing.hidden = false;
        }, HOLD_RING_DELAY_MS);

        this.holdMenuTimerId = window.setTimeout(() => {
            this.holdMenuTimerId = null;
            if (!this.dragActive || this.dragMoved) return;
            this.holdRing.hidden = true;
            this.dragActive = false;
            this.holdSlideActive = true;
            this.openRadialMenu("main");
        }, HOLD_MENU_DELAY_MS);
    };

    private onPointerMove = (e: PointerEvent): void => {
        if (e.pointerId !== this.activePointerId) return;
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
        this.lastMouseMoveAt = Date.now();

        if (this.holdSlideActive) {
            this.updateHoldSlideHighlight(e.clientX, e.clientY);
            return;
        }
        if (!this.dragActive) return;

        const moved = Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY);
        if (moved > DRAG_THRESHOLD_PX && !this.dragMoved) this.beginActiveDrag(e.clientX);
        if (this.dragMoved) this.updateDragMove(e.clientX, e.clientY);
    };

    private onPointerUp = (e: PointerEvent): void => {
        if (e.pointerId !== this.activePointerId) return;

        if (this.holdSlideActive) {
            const targetNode = this.highlightedNode;
            this.holdSlideActive = false;
            this.activePointerId = null;
            try {
                this.root.releasePointerCapture(e.pointerId);
            } catch {
                // ignore
            }
            targetNode?._onRadialActivate?.();
            return;
        }

        if (!this.dragActive) return;
        const wasMoved = this.dragMoved;
        this.dragActive = false;
        this.dragMoved = false;
        this.grabSpoken = false;
        this.pointerDownWasFollowing = false;
        this.clearHoldTimers();
        this.clearDragQuipTimer();
        this.clearDragPoseTimers();
        this.activePointerId = null;
        this.root.classList.remove("is-dragging");

        try {
            this.root.releasePointerCapture(e.pointerId);
        } catch {
            // ignore
        }

        if (wasMoved) {
            const clamped = this.clampPosition(this.x, this.y);
            this.x = clamped.x;
            this.y = clamped.y;
            this.applyTransform();
            if (Math.random() < 0.75) this.say(LINES.drop, { force: true });
            this.enterIdle("south");
        } else {
            this.triggerPet();
        }
    };

    private onContextMenu = (e: MouseEvent): void => {
        if (this.destroyed) return;
        e.preventDefault();
        e.stopPropagation();
        if (this.isOverstimulated) {
            this.say(this.mode === "sleep" ? LINES.overstimSleep : LINES.retreatBusy, { force: true });
            return;
        }
        this.clearHoldTimers();
        this.dragActive = false;
        this.dragMoved = false;
        this.holdSlideActive = false;
        this.pointerDownWasFollowing = false;
        this.openRadialMenu("main");
    };

    private onDocumentPointerDown = (e: PointerEvent): void => {
        if (!this.menuOpen) return;
        if (e.target instanceof Node && (this.radialMenu.contains(e.target) || this.root.contains(e.target))) return;
        this.closeRadialMenu();
        this.enterIdle("south");
    };

    private onDocumentKeyDown = (e: KeyboardEvent): void => {
        if (e.key === "Escape" && this.menuOpen) {
            e.stopImmediatePropagation();
            this.closeRadialMenu();
            this.enterIdle("south");
        }
    };

    private onResize = (): void => {
        const clamped = this.clampPosition(this.x, this.y);
        this.x = clamped.x;
        this.y = clamped.y;
        this.applyTransform();
    };

    private bindListeners(): void {
        document.addEventListener("mousemove", this.onMouseMove, { passive: true });
        document.addEventListener("pointerdown", this.onDocumentPointerDown);
        document.addEventListener("keydown", this.onDocumentKeyDown, true);
        this.root.addEventListener("pointerdown", this.onPointerDown);
        this.root.addEventListener("pointermove", this.onPointerMove);
        this.root.addEventListener("pointerup", this.onPointerUp);
        this.root.addEventListener("pointercancel", this.onPointerUp);
        this.root.addEventListener("contextmenu", this.onContextMenu);
        window.addEventListener("resize", this.onResize, { passive: true });
    }

    private unbindListeners(): void {
        document.removeEventListener("mousemove", this.onMouseMove);
        document.removeEventListener("pointerdown", this.onDocumentPointerDown);
        document.removeEventListener("keydown", this.onDocumentKeyDown, true);
        this.root.removeEventListener("pointerdown", this.onPointerDown);
        this.root.removeEventListener("pointermove", this.onPointerMove);
        this.root.removeEventListener("pointerup", this.onPointerUp);
        this.root.removeEventListener("pointercancel", this.onPointerUp);
        this.root.removeEventListener("contextmenu", this.onContextMenu);
        window.removeEventListener("resize", this.onResize);
    }
}

export default definePlugin({
    name: "ReiAyanamiPet",
    description: "Interactive Rei Ayanami pixel-art oneko pet for Discord.",
    authors: [{ name: "noemiarz", id: 0n }],
    tags: ["Fun", "Appearance"],
    settings,

    start() {
        activePet?.destroy();
        activePet = new ReiPetController();
    },

    stop() {
        activePet?.destroy();
        activePet = null;
    },
});
