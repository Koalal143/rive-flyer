import React from 'react';
import { ExperimentButton } from './ExperimentNotice.jsx';

const appStores = [
  ['App Store', 'app_store', 'app-store.svg', 'https://apps.apple.com/ru/app/id1303445343'],
  ['Google Play', 'google_play', 'google-play.png', 'https://play.google.com/store/apps/details?id=ru.rivegauche.app'],
  ['RuStore', 'rustore', 'rustore.png', 'https://www.rustore.ru/catalog/app/ru.rivegauche.app'],
  ['AppGallery', 'app_gallery', 'app-gallery.png', 'https://appgallery.huawei.com/app/C101138483'],
];

export function AppStoreBadges({ directLinks = false }) {
  return (
    <div className="app-links" role="group" aria-label="Магазины приложений">
      {appStores.map(([name, target, file, url]) => {
        const label = `Скачать на ${name}`;
        const badge = <img src={`${import.meta.env.BASE_URL}store-badges/${file}`} alt="" />;

        return directLinks ? (
          <a className="app-badge" key={name} aria-label={label} href={url} target="_blank" rel="noopener noreferrer">
            {badge}
          </a>
        ) : (
          <ExperimentButton className="app-badge link-button" key={name} aria-label={label}
            eventKind="app_click" eventTarget={target}>
            {badge}
          </ExperimentButton>
        );
      })}
    </div>
  );
}
