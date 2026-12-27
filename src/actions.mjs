import fs from "node:fs";
import {
  loadSettings,
  saveSettings,
  ensureVaultLink,
  loadWorkspaces,
  recordWorkspace,
  removeWorkspaceRecord,
  scanVaultSkills,
  scanInstalledExtensions,
  toggleInstalledExtension,
  buildPacks,
  readWorkspaceSkillsConfig,
  writeWorkspaceSkillsConfig,
  readGlobalSkillsConfig,
  writeGlobalSkillsConfig,
  installSkillsFromGitHub,
  installSkillsFromLocal,
  renamePack,
  removeSkillFromVault,
  removePackFromVault,
  uninstallExtensionAndVaultSync,
  getSyncInfo,
  setGlobalGitIdentity,
  createVaultSyncSnapshot,
  restoreVaultSyncToMachine,
  gitPushVaultBackup,
  gitPullVaultBackup,
  runVaultSyncSelfCheck,
  exportSkillPackageZip,
  pickFolderDialog,
  revealPathInExplorer,
  scanImportableSources,
  loadVaultRegistry,
  saveVaultRegistry,
  normalizeFsPath,
  buildCrossAiPrompt,
  exportPromptToFile,
  syncToExternalIde,
  checkPluginSelfUpdate,
  runPluginSelfUpdate,
  checkUpstreamSkillUpdates,
  updatePackFromUpstream,
  updateExtensionFromUpstream,
  updateAllUpstreamSkills,
  splitMixedPack,
  VAULT_LINK_TILDE_PATH,
} from "./vault-core.mjs";

export function buildFullState(dataDir, requestedWorkspace) {
  const settings = loadSettings(dataDir);
  try {
    ensureVaultLink(settings.vaultDir);
  } catch {
    // ignore
  }

  let workspaces = loadWorkspaces(dataDir);
  if (requestedWorkspace && fs.existsSync(normalizeFsPath(requestedWorkspace))) {
    workspaces = recordWorkspace(dataDir, requestedWorkspace);
  }

  const activeWorkspace = requestedWorkspace
    ? normalizeFsPath(requestedWorkspace)
    : workspaces[0]?.path || "";

  const skills = scanVaultSkills(settings.vaultDir);
  const vaultSkillSet = new Set(skills.map((s) => s.dirName));
  const wsConfig = readWorkspaceSkillsConfig(activeWorkspace, settings.vaultDir);
  const globalConfig = readGlobalSkillsConfig(settings.vaultDir);
  const installedExtensions = scanInstalledExtensions(vaultSkillSet, settings.vaultDir);
  const packs = buildPacks(
    skills,
    wsConfig.enabledSkills,
    globalConfig.enabledSkills,
    settings.vaultDir,
    installedExtensions
  );
  const registry = loadVaultRegistry(settings.vaultDir);
  const importables = scanImportableSources(settings.vaultDir);
  const syncInfo = getSyncInfo(settings.vaultDir);

  return {
    vaultDir: settings.vaultDir,
    vaultLinkPath: VAULT_LINK_TILDE_PATH,
    activeWorkspace,
    workspaces,
    skills,
    packs,
    enabledSkills: wsConfig.enabledSkills,
    globalSkills: globalConfig.enabledSkills,
    workspaceConfigPath: wsConfig.configPath,
    globalConfigPath: globalConfig.configPath,
    otherEntriesCount: wsConfig.otherEntriesCount,
    presets: registry.presets || [],
    importables,
    installedExtensions,
    syncInfo,
  };
}

export async function dispatchAppAction(dataDir, action, args = {}) {
  const settings = loadSettings(dataDir);
  switch (action) {
    case "app_get_state":
      return buildFullState(dataDir, args.workspacePath);

    case "app_set_workspace_skills": {
      recordWorkspace(dataDir, args.workspacePath);
      const res = writeWorkspaceSkillsConfig(args.workspacePath, args.enabledSkills, settings.vaultDir);
      return { ...buildFullState(dataDir, args.workspacePath), lastAction: res };
    }

    case "app_set_global_skills": {
      const res = writeGlobalSkillsConfig(args.globalSkills, settings.vaultDir);
      return { ...buildFullState(dataDir, args.workspacePath), lastAction: res };
    }

    case "app_toggle_extension": {
      const res = toggleInstalledExtension(args.pluginName, args.enabled);
      return { ...buildFullState(dataDir, args.workspacePath), lastAction: res };
    }

    case "app_install_skill": {
      const res =
        args.sourceType === "github"
          ? installSkillsFromGitHub({
              input: args.input,
              skillFilter: args.skillFilter,
              packName: args.packName,
              packageAsPlugin: args.packageAsPlugin !== false,
              enableGlobal: Boolean(args.enableGlobal),
              vaultDir: settings.vaultDir,
            })
          : installSkillsFromLocal({
              localPath: args.input,
              sourceLabel: args.sourceLabel,
              packTitle: args.packName,
              vaultDir: settings.vaultDir,
            });

      if (args.enableInWorkspace && args.workspacePath && res.installed.length > 0) {
        const wsCfg = readWorkspaceSkillsConfig(args.workspacePath, settings.vaultDir);
        const merged = Array.from(new Set([...wsCfg.enabledSkills, ...res.installed]));
        writeWorkspaceSkillsConfig(args.workspacePath, merged, settings.vaultDir);
      }
      if (args.enableGlobal && res.installed.length > 0) {
        const glCfg = readGlobalSkillsConfig(settings.vaultDir);
        const merged = Array.from(new Set([...glCfg.enabledSkills, ...res.installed]));
        writeGlobalSkillsConfig(merged, settings.vaultDir);
      }
      return {
        ...buildFullState(dataDir, args.workspacePath),
        installed: res.installed,
        installedPackId: res.packId,
        packagedPlugin: res.packagedPlugin || null,
      };
    }

    case "app_rename_pack": {
      renamePack(settings.vaultDir, args.packId, args.title, args.description);
      return buildFullState(dataDir, args.workspacePath);
    }

    case "app_remove_skill": {
      removeSkillFromVault(args.skillName, settings.vaultDir, args.workspacePath);
      return buildFullState(dataDir, args.workspacePath);
    }

    case "app_remove_pack": {
      const res = removePackFromVault(args.packId, {
        uninstallPlugin: args.uninstallPlugin !== false,
        vaultDir: settings.vaultDir,
        workspacePath: args.workspacePath,
      });
      return { ...buildFullState(dataDir, args.workspacePath), lastAction: res };
    }

    case "app_uninstall_extension": {
      const res = uninstallExtensionAndVaultSync(args.pluginName, {
        vaultDir: settings.vaultDir,
        workspacePath: args.workspacePath,
      });
      return { ...buildFullState(dataDir, args.workspacePath), lastAction: res };
    }

    case "app_sync_snapshot": {
      const snap = createVaultSyncSnapshot(settings.vaultDir, args.outputDir || "");
      return { ...buildFullState(dataDir, args.workspacePath), syncSnapshot: snap };
    }

    case "app_sync_restore": {
      const report = restoreVaultSyncToMachine(args.vaultDir || settings.vaultDir, dataDir, {
        updateExisting: args.updateExisting !== false,
      });
      return { ...buildFullState(dataDir, args.workspacePath), syncReport: report };
    }

    case "app_sync_git_config": {
      const cfg = setGlobalGitIdentity({
        userName: args.userName,
        userEmail: args.userEmail,
      });
      return { ...buildFullState(dataDir, args.workspacePath), gitConfigResult: cfg };
    }

    case "app_sync_git_push": {
      const res = gitPushVaultBackup({
        vaultDir: settings.vaultDir,
        remoteUrl: args.remoteUrl,
        userName: args.userName,
        userEmail: args.userEmail,
      });
      return { ...buildFullState(dataDir, args.workspacePath), syncPush: res };
    }

    case "app_sync_git_pull": {
      const res = gitPullVaultBackup({
        remoteUrl: args.remoteUrl,
        targetDir: args.targetDir || settings.vaultDir,
        dataDir,
        autoRestore: args.autoRestore !== false,
        updateExisting: args.updateExisting !== false,
        autoStash: Boolean(args.autoStash),
      });
      return { ...buildFullState(dataDir, args.workspacePath), syncReport: res.report, syncSelfCheck: res.selfCheck };
    }

    case "app_sync_self_check": {
      const selfCheck = runVaultSyncSelfCheck(args.vaultDir || settings.vaultDir, {
        mode: "manual",
        checkRemote: args.checkRemote !== false,
      });
      return { ...buildFullState(dataDir, args.workspacePath), syncSelfCheck: selfCheck };
    }

    case "app_export_skill_zip": {
      return exportSkillPackageZip({
        packIds: args.packIds,
        skillNames: args.skillNames,
        targetPlatform: args.targetPlatform || "deepseek",
        outputDir: args.outputDir,
        vaultDir: settings.vaultDir,
      });
    }

    case "app_pick_folder": {
      return pickFolderDialog(args.title || "请选择文件夹", args.initialDir || settings.vaultDir);
    }

    case "app_reveal_path": {
      return revealPathInExplorer(args.targetPath);
    }

    case "app_import_existing": {
      const allInstalled = [];
      for (const item of args.items || []) {
        const r = installSkillsFromLocal({
          localPath: item.path,
          sourceLabel: item.source,
          vaultDir: settings.vaultDir,
        });
        allInstalled.push(...r.installed);
      }
      return { ...buildFullState(dataDir, args.workspacePath), installed: allInstalled };
    }

    case "app_manage_workspace": {
      const norm = normalizeFsPath(args.workspacePath);
      if (args.action === "add") {
        if (!fs.existsSync(norm)) throw new Error(`目录不存在: ${norm}`);
        recordWorkspace(dataDir, norm);
        return buildFullState(dataDir, norm);
      }
      removeWorkspaceRecord(dataDir, norm);
      return buildFullState(dataDir, "");
    }

    case "app_manage_preset": {
      const registry = loadVaultRegistry(settings.vaultDir);
      if (args.action === "save") {
        const presetId = args.id || `preset-${Date.now()}`;
        const presetName = (args.name || "未命名预设").trim();
        const next = (registry.presets || []).filter((p) => p.id !== presetId);
        next.push({ id: presetId, name: presetName, skills: args.skills || [] });
        registry.presets = next;
      } else if (args.action === "delete" && args.id) {
        registry.presets = (registry.presets || []).filter((p) => p.id !== args.id);
      }
      saveVaultRegistry(settings.vaultDir, registry);
      return buildFullState(dataDir, args.workspacePath);
    }

    case "app_update_settings": {
      saveSettings(dataDir, { vaultDir: args.vaultDir });
      return buildFullState(dataDir, args.workspacePath);
    }

    case "app_export_cross_ai": {
      if (args.mode === "file") {
        return exportPromptToFile({
          skillNames: args.skillNames,
          targetPlatform: args.targetPlatform || "deepseek",
          outputDir: args.outputDir,
          vaultDir: settings.vaultDir,
        });
      }
      if (args.mode === "ide") {
        return syncToExternalIde({
          workspacePath: args.workspacePath,
          skillNames: args.skillNames,
          targetIde: args.targetIde || "cursor",
          vaultDir: settings.vaultDir,
        });
      }
      return buildCrossAiPrompt({
        skillNames: args.skillNames,
        targetPlatform: args.targetPlatform || "deepseek",
        vaultDir: settings.vaultDir,
      });
    }

    case "app_check_self_update": {
      return checkPluginSelfUpdate({ force: Boolean(args.force) });
    }

    case "app_run_self_update": {
      const res = runPluginSelfUpdate();
      return { ...buildFullState(dataDir, args.workspacePath), selfUpdateResult: res };
    }

    case "app_check_upstream_updates": {
      return checkUpstreamSkillUpdates({
        vaultDir: settings.vaultDir,
        dataDir,
        packId: args.packId || "",
        extDirName: args.extDirName || "",
        force: Boolean(args.force),
        includeOfficial: Boolean(args.includeOfficial),
      });
    }

    case "app_update_pack_upstream": {
      const res = await updatePackFromUpstream({
        vaultDir: settings.vaultDir,
        dataDir,
        packId: args.packId,
        sourceKey: args.sourceKey || "",
        includeNewSkills: args.includeNewSkills !== false,
      });
      return { ...buildFullState(dataDir, args.workspacePath), upstreamUpdateReport: res };
    }

    case "app_update_extension_upstream": {
      const res = await updateExtensionFromUpstream({
        vaultDir: settings.vaultDir,
        dataDir,
        extDirName: args.extDirName,
      });
      return { ...buildFullState(dataDir, args.workspacePath), extensionUpdateReport: res };
    }

    case "app_update_all_upstream": {
      const res = await updateAllUpstreamSkills({
        vaultDir: settings.vaultDir,
        dataDir,
        includeUntracked: Boolean(args.includeUntracked),
      });
      return { ...buildFullState(dataDir, args.workspacePath), upstreamBatchReport: res };
    }

    case "app_split_mixed_pack": {
      const res = splitMixedPack({
        vaultDir: settings.vaultDir,
        packId: args.packId,
      });
      return { ...buildFullState(dataDir, args.workspacePath), splitPackResult: res };
    }

    default:
      throw new Error(`未知操作: ${action}`);
  }
}
