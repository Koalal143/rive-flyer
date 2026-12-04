import React, { useEffect, useRef, useState } from 'react';
import qrcode from 'qrcode-generator';
import { asset } from './catalog.js';
import './gift-access.css';

const demoPhonePrefix = '+7 (000)';
const demoPhoneLength = 7;
const digitCount = 6;
const sessionKey = 'rg-demo-gift-ready';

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

export function GiftAccess() {
  const [step, setStep] = useState(() => giftIsReady() ? 'gift' : 'choose');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [caret, setCaret] = useState(0);
  const [error, setError] = useState(false);
  const focusAfterChange = useRef(false);
  const panelTitle = useRef(null);
  const codeInput = useRef(null);
  const phoneInput = useRef(null);

  useEffect(() => {
    if (!focusAfterChange.current) return;
    focusAfterChange.current = false;
    const target = { code: codeInput, phone: phoneInput }[step] ?? panelTitle;
    target.current?.focus({ preventScroll: true });
  }, [step]);

  function changeStep(nextStep) {
    focusAfterChange.current = true;
    setError(false);
    setStep(nextStep);
  }

  function updateCode(event) {
    const input = event.currentTarget;
    const digits = input.value.replace(/\D/g, '').slice(0, digitCount);
    const position = Math.min(input.value.slice(0, input.selectionStart).replace(/\D/g, '').length, digitCount);
    input.value = digits;
    input.setSelectionRange(position, position);
    setCode(digits);
    setCaret(position);
    setError(false);
  }

  function confirmPhone(event) {
    event.preventDefault();
    if (phone.length !== demoPhoneLength) {
      setError(true);
      phoneInput.current?.focus();
      return;
    }
    changeStep('code');
  }

  function issueGift() {
    try {
      sessionStorage.setItem(sessionKey, 'true');
    } catch {
      // The QR still works when browser storage is unavailable.
    }
    setPhone('');
    setCode('');
    setCaret(0);
    changeStep('gift');
  }

  function confirmCode(event) {
    event.preventDefault();
    if (code.length !== digitCount) {
      setError(true);
      codeInput.current?.focus();
      return;
    }
    issueGift();
  }

  function chooseAgain() {
    try {
      sessionStorage.removeItem(sessionKey);
    } catch {
      // Choosing another demo path works even without session storage.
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
              <p>Выберите способ демовхода.</p>
              <div className="gift-access-options">
                <button type="button" className="button button-dark" onClick={() => changeStep('account')}>
                  Войти в Рив Гош
                </button>
                <button type="button" className="button button-outline" onClick={() => changeStep('phone')}>
                  Ввести номер телефона
                </button>
              </div>
            </div>
          )}

          {step === 'account' && (
            <div className="gift-access-step">
              <h3 ref={panelTitle} tabIndex={-1}>Демоаккаунт Рив Гош</h3>
              <p>Готовый тестовый профиль. Можно сразу получить QR-код.</p>
              <div className="gift-access-actions">
                <button type="button" className="button button-dark" onClick={issueGift}>Войти в демоаккаунт</button>
                <button type="button" className="text-button" onClick={() => changeStep('choose')}>Назад</button>
              </div>
            </div>
          )}

          {step === 'phone' && (
            <form className="gift-access-step" onSubmit={confirmPhone}>
              <h3><label htmlFor="demo-gift-phone">Введите тестовый номер</label></h3>
              <p id="demo-gift-phone-help">После +7 (000) добавьте любые 7 цифр. SMS не отправляется.</p>
              <div className="gift-access-number">
                <span aria-hidden="true">{demoPhonePrefix}</span>
                <input ref={phoneInput} id="demo-gift-phone" type="text" inputMode="numeric"
                  autoComplete="off" placeholder="123-45-67" value={phone}
                  aria-describedby={error ? 'demo-gift-phone-help demo-gift-phone-error' : 'demo-gift-phone-help'}
                  aria-invalid={error || undefined} onChange={event => {
                    const value = event.currentTarget.value.replace(/^\+7\s*\(000\)/, '');
                    setPhone(value.replace(/\D/g, '').slice(0, demoPhoneLength));
                    setError(false);
                  }} />
              </div>
              {error && <p className="gift-access-error" id="demo-gift-phone-error" role="alert">Введите все 7 цифр.</p>}
              <div className="gift-access-actions">
                <button type="submit" className="button button-dark">Перейти к вводу кода</button>
                <button type="button" className="text-button" onClick={() => changeStep('choose')}>Назад</button>
              </div>
            </form>
          )}

          {step === 'code' && (
            <form className="gift-access-step" onSubmit={confirmCode}>
              <h3><label htmlFor="demo-gift-code">Введите код</label></h3>
              <p id="demo-gift-code-help">Подойдут любые 6 цифр, например 123456.</p>
              <div className="gift-access-code">
                <input ref={codeInput} id="demo-gift-code" type="text" inputMode="numeric"
                  autoComplete="off" spellCheck={false} value={code}
                  aria-describedby={error ? 'demo-gift-code-help demo-gift-code-error' : 'demo-gift-code-help'}
                  aria-invalid={error || undefined} onChange={updateCode}
                  onSelect={event => setCaret(event.currentTarget.selectionStart)} />
                <div className="gift-access-digits" aria-hidden="true">
                  {Array.from({ length: digitCount }, (_, index) => (
                    <span key={index} data-caret={index === Math.min(caret, digitCount - 1)}>
                      {code[index] ?? '–'}
                    </span>
                  ))}
                </div>
              </div>
              {error && <p className="gift-access-error" id="demo-gift-code-error" role="alert">Введите все 6 цифр.</p>}
              <div className="gift-access-actions">
                <button className="button button-dark" type="submit">Получить QR-код</button>
                <button className="text-button" type="button" onClick={() => {
                  setCode('');
                  setCaret(0);
                  changeStep('phone');
                }}>Назад</button>
              </div>
            </form>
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
