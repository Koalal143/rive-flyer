import React, { useEffect, useRef, useState } from 'react';
import qrcode from 'qrcode-generator';
import { asset, storefrontUrl } from './catalog.js';
import { AppStoreBadges } from './AppStoreBadges.jsx';
import './gift-access.css';

const sessionKey = 'rg-demo-gift-ready-v2';
const samplePostUrl = 'https://social.example/coffee-post';
const screenshotTypes = ['image/jpeg', 'image/png', 'image/webp'];
const screenshotLimit = 10 * 1024 * 1024;
function giftIsReady() {
  try {
    return sessionStorage.getItem(sessionKey) === 'true';
  } catch {
    return false;
  }
}

function demoQrImage() {
  const qr = qrcode(0, 'M');
  qr.addData(new URL('/gift/demo', window.location.origin).href);
  qr.make();
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(qr.createSvgTag(8));
}

function isPostUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.pathname !== '/' && !url.username && !url.password;
  } catch {
    return false;
  }
}

function PhotoProof({ onReview, onBack, headingRef }) {
  const [link, setLink] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');
  const fileInput = useRef(null);

  function chooseFile(event) {
    const file = event.currentTarget.files[0];
    setScreenshot(null);
    setConfirmed(false);
    setError('');
    if (!file) return;
    if (!screenshotTypes.includes(file.type) || file.size === 0 || file.size > screenshotLimit) {
      event.currentTarget.value = '';
      setError('Выберите скриншот в формате PNG, JPG или WebP до 10 МБ.');
      return;
    }
    setScreenshot(file);
    setLink('');
  }

  function changeLink(value) {
    setLink(value);
    setScreenshot(null);
    fileInput.current.value = '';
    setConfirmed(false);
    setError('');
  }

  function submit(event) {
    event.preventDefault();
    if (!screenshot && !isPostUrl(link.trim())) {
      setError('Добавьте ссылку на пост с https:// или выберите скриншот.');
      return;
    }
    if (!confirmed) {
      setError('Подтвердите, что в публикации есть фото из кофейни и описание акции.');
      return;
    }
    onReview();
  }

  return (
    <form className="gift-access-step" onSubmit={submit} noValidate>
      <h3 ref={headingRef} tabIndex={-1}>Фото из кофейни</h3>
      <p>Сделайте фото в кофейне и добавьте к публикации короткое описание акции.
        Добавьте ссылку на пост с фото или скриншот публикации.</p>
      <p id="gift-proof-privacy" className="gift-access-hint">
        Без имён, лиц, профилей и других личных данных. Материалы остаются в этой вкладке.
        Для проверки сценария можно использовать готовый пример.
      </p>
      <div className="gift-proof">
        <label htmlFor="gift-proof-link">Ссылка на пост</label>
        <input id="gift-proof-link" className="gift-proof-link" type="url" inputMode="url"
          autoComplete="off" spellCheck={false} maxLength={2048} placeholder={samplePostUrl} value={link}
          aria-describedby="gift-proof-privacy" onChange={event => changeLink(event.target.value)} />
        <input id="gift-proof-file" className="visually-hidden" type="file" ref={fileInput}
          accept={screenshotTypes.join(',')} aria-describedby="gift-proof-privacy" onChange={chooseFile} />
        <div className="gift-proof-alternatives">
          <label htmlFor="gift-proof-file" className="button button-outline">
            {screenshot ? 'Заменить скриншот' : 'Выбрать скриншот'}
          </label>
          <button type="button" className="text-button" onClick={() => {
            changeLink(samplePostUrl);
            setConfirmed(true);
          }}>Использовать пример</button>
        </div>
        {screenshot && <p className="gift-proof-file-status" role="status">Скриншот выбран</p>}
        <label className="gift-proof-confirm">
          <input type="checkbox" checked={confirmed} onChange={event => {
            setConfirmed(event.target.checked);
            setError('');
          }} />
          <span>В публикации есть фото из кофейни и описание акции. Личные данные скрыты.</span>
        </label>
      </div>
      {error && <p className="gift-access-error" role="alert">{error}</p>}
      <div className="gift-access-actions">
        <button type="submit" className="button button-dark">Пройти демопроверку</button>
        <button className="text-button" type="button" onClick={onBack}>Назад</button>
      </div>
    </form>
  );
}

export function GiftAccess() {
  const [step, setStep] = useState(() => giftIsReady() ? 'gift' : 'choose');
  const focusAfterChange = useRef(false);
  const panelTitle = useRef(null);

  useEffect(() => {
    if (!focusAfterChange.current) return;
    focusAfterChange.current = false;
    panelTitle.current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    if (step !== 'review') return;
    const timeout = window.setTimeout(() => {
      focusAfterChange.current = true;
      setStep('approved');
    }, 1400);
    return () => window.clearTimeout(timeout);
  }, [step]);

  function changeStep(nextStep) {
    focusAfterChange.current = true;
    setStep(nextStep);
  }

  function issueGift() {
    try {
      sessionStorage.setItem(sessionKey, 'true');
    } catch {
      // The QR still works when browser storage is unavailable.
    }
    changeStep('gift');
  }

  function chooseAgain() {
    try {
      sessionStorage.removeItem(sessionKey);
    } catch {
      // Returning to the start works when browser storage is unavailable.
    }
    changeStep('choose');
  }

  const qrImage = step === 'gift' ? demoQrImage() : null;

  return (
    <section className="section gift-access" id="gift-access" aria-labelledby="gift-access-title">
      <div className="wrap gift-access-layout">
        <div className="gift-access-intro">
          <h2 id="gift-access-title">
            QR-код на <span className="gift-access-title-end">бальзам<sup><a href="#prototype-note"
              aria-label="Примечание об учебном прототипе">*</a></sup></span>
          </h2>
          <img src={asset('balm')} alt="" loading="lazy" decoding="async" />
        </div>

        <div className="gift-access-panel">
          {step === 'choose' && (
            <div className="gift-access-step">
              <h3 ref={panelTitle} tabIndex={-1}>Как получить QR-код</h3>
              <p>Подтвердите фото из кофейни или выберите вход в Рив Гош.</p>
              <div className="gift-access-options">
                <button type="button" className="button button-dark" onClick={() => changeStep('photo')}>
                  Фото из кофейни
                </button>
                <button type="button" className="button button-outline" onClick={() => changeStep('account')}>
                  Войти в Рив Гош
                </button>
              </div>
            </div>
          )}

          {step === 'photo' && <PhotoProof headingRef={panelTitle} onReview={() => changeStep('review')}
            onBack={() => changeStep('choose')} />}

          {(step === 'review' || step === 'approved') && (
            <div className="gift-access-step" key={step}>
              <h3 ref={panelTitle} tabIndex={-1}>{step === 'review' ? 'Идёт демопроверка' : 'Демопроверка завершена'}</h3>
              <p>Прототип показывает этап модерации. Проверка содержания публикации в этот сценарий не входит.</p>
              <div className="gift-access-actions">
                {step === 'approved' && <button type="button" className="button button-dark" onClick={issueGift}>Получить QR-код</button>}
                <button type="button" className="text-button" onClick={() => changeStep('photo')}>Назад</button>
              </div>
            </div>
          )}

          {step === 'account' && (
            <div className="gift-access-step">
              <h3 ref={panelTitle} tabIndex={-1}>Вход в Рив Гош</h3>
              <p>Данные аккаунта здесь не запрашиваются.</p>
              <div className="gift-access-options">
                <div className="gift-access-app-option">
                  <div className="gift-access-bonus-note" id="gift-app-bonus" role="note">
                    <span className="gift-access-bubble-amount">До <strong>2&nbsp;500</strong></span>
                    <span className="gift-access-bubble-copy">
                      бонусов<a className="gift-bonus-footnote"
                        href="#prototype-note" aria-label="Примечание о бонусах">*</a>
                    </span>
                  </div>
                  <button type="button" className="button button-dark" aria-describedby="gift-app-bonus"
                    onClick={() => changeStep('app')}>Скачать приложение</button>
                </div>
                <button type="button" className="button button-outline" onClick={() => changeStep('website')}>Через сайт</button>
              </div>
              <button type="button" className="text-button gift-access-restart" onClick={() => changeStep('choose')}>Назад</button>
            </div>
          )}

          {(step === 'website' || step === 'app') && (
            <div className="gift-access-step" key={step}>
              <h3 ref={panelTitle} tabIndex={-1}>{step === 'app' ? 'Вход через приложение' : 'Вход через сайт'}</h3>
              <p>Для демонстрации достаточно нажать «Получить демо-QR». Данные аккаунта здесь не запрашиваются.</p>
              {step === 'app' && (
                <div className="gift-access-bonus">
                  <strong>
                    До 2 500 бонусов за установку и регистрацию в приложении<a className="gift-bonus-footnote"
                      href="#prototype-note" aria-label="Примечание о бонусах">*</a>
                  </strong>
                  <span>Актуальные бонусы определяет Рив Гош по своим правилам.</span>
                </div>
              )}
              <div className="gift-access-external">
                {step === 'app' ? <AppStoreBadges directLinks /> : (
                  <a className="text-button" href={storefrontUrl} target="_blank" rel="noopener noreferrer">
                    Открыть официальный сайт
                  </a>
                )}
              </div>
              <div className="gift-access-actions">
                <button type="button" className="button button-dark" onClick={issueGift}>Получить демо-QR</button>
                <button type="button" className="text-button" onClick={() => changeStep('account')}>Назад</button>
              </div>
            </div>
          )}

          {step === 'gift' && (
            <div className="gift-access-step gift-access-issued">
              <div>
                <h3 ref={panelTitle} tabIndex={-1}>Ваш QR-код готов</h3>
                <p>Демонстрационный код действует только в учебном проекте.</p>
                <div className="gift-access-actions">
                  <a className="button button-dark" href={qrImage} download="rive-gauche-qr.svg">Сохранить QR-код</a>
                  <a className="text-button" href="#shops">Магазины на карте</a>
                </div>
                <button type="button" className="text-button gift-access-restart" onClick={chooseAgain}>Попробовать другой способ</button>
              </div>
              <img src={qrImage} width={148} height={148} alt="Демонстрационный QR-код на бальзам" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
