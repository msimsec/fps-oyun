'use strict';

// =====================================================================
//  SEKMELER ARASI EŞİTLEME
//  Aynı oyuncu iki sekmede açıkken her sekme kaydı kendi bellek kopyasından yazar.
//  Eşitleme olmazsa bir sekmedeki satın alma ya da rekor, öbür sekme kaydedince
//  (ör. kapanırken) silinir. Başka sekme yazdığında tarayıcı 'storage' olayı gönderir;
//  gelen veri burada bu sekmenin durumuyla birleştirilir:
//  - altın: gelen değer + bu sekmenin son eşitlemeden beri kazandığı/harcadığı fark
//  - yükseltmeler, silahlar, skinler: yalnızca artan değerler → en yüksek / açık olan
//  - kalkan ve kuşanılan skin: bu sekme değiştirmediyse gelen değer
//  - rekorlar ve başarımlar: her değişiklikte hemen yazıldıkları için gelen (ve açık olan) alınır
// =====================================================================
const SYNC_PROFILE = profiles.current;        // bu sekmenin yüklediği oyuncu (anahtarlar buna bağlı)

function adoptSave(inc) {
    const base = syncedSave;
    player.gold = Math.min(1000000, Math.max(0, inc.gold + player.gold - base.gold));
    player.damage = Math.max(player.damage, inc.damage);
    player.maxAmmo = Math.max(player.maxAmmo, inc.maxAmmo);
    UPGRADE_IDS.forEach(id => { player.upgrades[id] = Math.max(player.upgrades[id], inc.upgrades[id]); });
    BUY_WEAPONS.forEach(id => {
        if (!inc.weapons[id] || player.ownedWeapons[id]) return;
        player.ownedWeapons[id] = true;
        if (run.active) player.arsenal[id] = { ammo: magSize(id), pool: WEAPONS[id].startPool };   // elin ortasında da kullanılabilsin
    });
    SKINS.forEach(id => { if (inc.unlockedSkins[id]) player.unlockedSkins[id] = true; });
    if (player.hasShield === base.hasShield) player.hasShield = inc.hasShield;
    if (player.activeSkin === base.activeSkin && player.unlockedSkins[inc.activeSkin]) player.activeSkin = inc.activeSkin;
    syncedSave = inc;

    const oldMax = player.maxHealth;
    applyMaxHealth();
    if (!run.active) player.health = player.maxHealth;
    else if (player.maxHealth > oldMax) player.health += player.maxHealth - oldMax;
    updateWeaponSkinColors();
    updateHUD();
    if (state === 'shop') updateShopModal();
}

function adoptRecords(raw) {
    let o = null;
    try { o = JSON.parse(raw); } catch (e) {}
    if (!o || typeof o !== 'object') return;
    MAP_IDS.forEach(id => { const r = emptyDiffRecords(); readDiffRecords(o[id], r); records[id] = r; });
    if (state === 'records') openRecords(recordsReturn, recordsMap);
}

function adoptAchievements(raw) {
    let o = null;
    try { o = JSON.parse(raw); } catch (e) {}
    if (!o || typeof o !== 'object') return;
    if (o.done && typeof o.done === 'object') ACHIEVEMENTS.forEach(a => { if (o.done[a.id] === true) ach.done[a.id] = true; });
    if (o.mapsReached && typeof o.mapsReached === 'object') MAP_IDS.forEach(id => { if (o.mapsReached[id] === true) ach.mapsReached[id] = true; });
    ach.totalKills = Math.max(ach.totalKills, clampInt(o.totalKills, 0, 0, 1e9));
}

window.addEventListener('storage', (e) => {
    if (profileDeleted || !SYNC_PROFILE) return;
    if (e.key === null) return;                                   // depo tümden temizlendi
    if (e.key === PROFILES_KEY) {
        // Bu sekmede oynayan oyuncu başka sekmede silindi: kaydı yeniden yazılmasın, giriş ekranına dön
        let o = null;
        try { o = JSON.parse(e.newValue); } catch (err) {}
        const list = o && Array.isArray(o.list) ? o.list : [];
        if (!list.some(p => p && p.id === SYNC_PROFILE)) {
            profileDeleted = true;
            try { sessionStorage.removeItem(PROFILE_CHOSEN_KEY); } catch (err) {}
            location.reload();
        }
        return;
    }
    if (e.newValue === null) return;
    if (e.key === SAVE_KEY) { const inc = parseSave(e.newValue); if (inc) adoptSave(inc); }
    else if (e.key === RECORDS_KEY) adoptRecords(e.newValue);
    else if (e.key === ACH_KEY) adoptAchievements(e.newValue);
});
