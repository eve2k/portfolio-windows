import type { ZzzCatalog } from '../api/_lib/zzz';

export const zzzFixture = {
  uid: 'FAKE-ACCOUNT',
  ttl: 7200,
  owner: { id: 'FAKE-ENKA-OWNER' },
  PlayerInfo: {
    SocialDetail: {
      Desc: 'Private signature',
      ProfileDetail: { Uid: 'FAKE-ACCOUNT', Nickname: 'Example Proxy', Level: 45, ProfileId: 77, Title: 96 },
      MedalList: [{ MedalType: 1, Value: 7, MedalIcon: 99, Uid: 'FAKE-MEDAL' }],
    },
    ShowcaseDetail: {
      AvatarList: [{
        Id: 91,
        Level: 50,
        TalentLevel: 3,
        PromotionLevel: 4,
        CoreSkillEnhancement: 2,
        SkillLevelList: [{ Index: 0, Level: 8, Uid: 'FAKE-SKILL' }, { Index: 99, Level: 9 }],
        ObtainmentTimestamp: 1234,
        Weapon: { Uid: 'FAKE-WEAPON', Id: 92, Level: 50, BreakLevel: 4, UpgradeLevel: 1, IsLocked: true },
        EquippedList: [{
          Slot: 1,
          Equipment: {
            Uid: 'FAKE-GEAR', Id: 93, Level: 12,
            MainPropertyList: [{ PropertyId: 11103, PropertyValue: 550 }],
            RandomPropertyList: [{ PropertyId: 20103, PropertyValue: 240, PropertyLevel: 3, Uid: 'FAKE-STAT' }],
          },
        }],
      }, { Id: 94, IsHidden: true, Level: 40 }],
    },
  },
};

export const zzzCatalog: ZzzCatalog = {
  avatars: { 91: { Name: 'agent_key', Rarity: 4 } },
  weapons: { 92: { ItemName: 'weapon_key', Rarity: 3 } },
  equipment: { Items: { 93: { SuitId: 95, Rarity: 4 } }, Suits: { 95: { Name: 'set_key' } } },
  property: { 11103: { Name: 'hp', Format: '{0:0}' }, 20103: { Name: 'crit', Format: '{0:0.#%}' } },
  titles: { Titles: { 96: { TitleText: 'title_key' } }, TitleVariants: { 97: { TitleText: 'variant_key' } } },
  locs: {
    en: { agent_key: 'Sample Agent', weapon_key: 'Sample Engine', set_key: 'Sample Set', hp: 'HP',
      crit: 'CRIT Rate', title_key: 'Sample Title', variant_key: 'Sample Variant' },
    vi: { title_key: 'Danh hiệu mẫu', crit: 'Tỷ lệ bạo kích' },
  },
};
