
const MODULE_ID = "traveller-fleet-command";
const VERSION = "0.1.0";

let socket = null;

console.log(
  `Traveller Fleet Command | Loading v${VERSION}`
);

Hooks.once("socketlib.ready", () => {
  try {
    socket = socketlib.registerModule(MODULE_ID);

    socket.register("connectionTest", connectionTest);

    console.log(
      "Traveller Fleet Command | Socket registered"
    );
  } catch (error) {
    console.error(
      "Traveller Fleet Command | Socket error",
      error
    );
  }
});

function connectionTest() {
  if (!game.user.isGM) {
    return {
      success: false,
      message: "GM execution required."
    };
  }

  return {
    success: true,
    module: MODULE_ID,
    version: VERSION,
    gm: game.user.name,
    foundry: game.version,
    system: game.system.id,
    timestamp: new Date().toISOString(),
    actorsModified: 0
  };
}

Hooks.once("ready", () => {
  const api = Object.freeze({
    version: VERSION,

    status() {
      return {
        module: MODULE_ID,
        version: VERSION,
        socketReady: !!socket,
        foundry: game.version,
        system: game.system.id,
        currentUser: game.user.name,
        isGM: game.user.isGM
      };
    },

    async ping() {
      if (!socket) {
        throw new Error(
          "Traveller Fleet Command socket unavailable."
        );
      }

      return await socket.executeAsGM(
        "connectionTest"
      );
    }
  });

  game.modules.get(MODULE_ID).api = api;

  console.log(
    `Traveller Fleet Command | v${VERSION} ready`
  );

  if (game.user.isGM) {
    ui.notifications.info(
      `Traveller Fleet Command v${VERSION} loaded.`
    );
  }
});
