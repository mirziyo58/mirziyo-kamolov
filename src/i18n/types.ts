export type Language = 'uz' | 'en' | 'ru';

export interface Translations {
  meta: {
    title: string;
    description: string;
  };
  boot: {
    lines: [string, string, string];
    brand: string;
    skip: string;
    progressLabel: string;
  };
  topBar: {
    brand: string;
    themeToLight: string;
    themeToDark: string;
    languageLabel: string;
    clockLabel: string;
  };
  home: {
    name: string;
    roles: string[];
    motto: string;
    enterRoom: string;
    avatarAlt: string;
    replayBoot: string;
  };
  room: {
    title: string;
    loading: string;
    backHome: string;
    openDesktop: string;
    hint: string;
    lampToDay: string;
    lampToNight: string;
    waveButton: string;
    coffeeButton: string;
    coffeeSip: string;
    clickPrompt: string;
    greeting: string;
    webglFallbackTitle: string;
    webglFallbackDesc: string;
    items: {
      codeMonitor: string;
      osMonitor: string;
      character: string;
      lamp: string;
      teacup: string;
      astronaut: string;
      plant: string;
      neonSign: string;
      keyboard: string;
      chair: string;
    };
  };
  desktop: {
    title: string;
    subtitle: string;
    description: string;
    backToRoom: string;
    backHome: string;
    welcomeTitle: string;
    welcomeMessage: string;
    start: string;
    searchPlaceholder: string;
    noAppsFound: string;
    comingSoonTitle: string;
    comingSoonNote: string;
    soundOn: string;
    soundOff: string;
    close: string;
    minimize: string;
    maximize: string;
    restore: string;
    apps: {
      about: string;
      projects: string;
      bots: string;
      chrome: string;
      playMarket: string;
      files: string;
      notepad: string;
      calculator: string;
      paint: string;
      calendar: string;
      terminal: string;
      mail: string;
      game: string;
      music: string;
      settings: string;
    };
    contextMenu: {
      refresh: string;
      wallpaper: string;
      settings: string;
    };
    wallpapers: {
      aurora: string;
      cyberGrid: string;
      sunsetPulse: string;
    };
    settings: {
      title: string;
      language: string;
      theme: string;
      dark: string;
      light: string;
      wallpaper: string;
      sound: string;
      animations: string;
      enabled: string;
      disabled: string;
      resetIcons: string;
      resetDone: string;
    };
    appsContent: {
      sampleBadge: string;
      loadingApp: string;
      about: {
        intro: string;
        skillsTitle: string;
        timelineTitle: string;
      };
      projects: {
        searchPlaceholder: string;
        all: string;
        web: string;
        ui: string;
        tools: string;
        back: string;
        technologies: string;
        liveDemo: string;
        sourceCode: string;
        empty: string;
      };
      bots: {
        openBot: string;
        replay: string;
        typing: string;
      };
      terminal: {
        welcome: string;
        hint: string;
        unknownCommand: string;
        helpList: string;
        themeSwitched: string;
        langSwitched: string;
        contactText: string;
      };
      mail: {
        title: string;
        sampleNotice: string;
        nameLabel: string;
        namePlaceholder: string;
        emailLabel: string;
        emailPlaceholder: string;
        messageLabel: string;
        messagePlaceholder: string;
        send: string;
        sentTitle: string;
        sentDesc: string;
        sendAnother: string;
        errName: string;
        errEmail: string;
        errMessage: string;
      };
      game: {
        title: string;
        score: string;
        highScore: string;
        start: string;
        pause: string;
        resume: string;
        restart: string;
        gameOver: string;
        controlsHint: string;
      };
      music: {
        title: string;
        royaltyFreeNote: string;
        play: string;
        pause: string;
        volume: string;
        playing: string;
        paused: string;
      };
    };
  };
}
