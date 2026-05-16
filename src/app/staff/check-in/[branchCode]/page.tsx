'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { staffCheckIn, staffCheckOut, checkActiveAttendance } from '@/app/actions/staff';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, LogIn, LogOut, MapPin, Clock, Camera, X, RefreshCw, Search } from 'lucide-react';
import { toast } from 'sonner';
import { formatDateTime } from '@/lib/utils';
import { use } from 'react';

interface Props {
  params: Promise<{ branchCode: string }>;
}

export default function StaffCheckInPage({ params }: Props) {
  const { branchCode } = use(params);
  const [identifier, setIdentifier] = useState('');
  const [pending, setPending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [checkedIn, setCheckedIn] = useState(false);
  const [staffName, setStaffName] = useState('');
  const [attendanceId, setAttendanceId] = useState('');
  const [checkInTime, setCheckInTime] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [identified, setIdentified] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {}
      );
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  async function startCamera() {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError('Не удалось открыть камеру. Разрешите доступ к камере в настройках браузера.');
    }
  }

  function takeSnapshot() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    const size = Math.min(video.videoWidth, video.videoHeight);
    canvas.width = 640;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const sx = (video.videoWidth - size) / 2;
    const sy = (video.videoHeight - size) / 2;
    ctx.drawImage(video, sx, sy, size, size, 0, 0, 640, 640);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
    setSelfiePreview(dataUrl);
    stopCamera();
  }

  function retakeSelfie() {
    setSelfiePreview(null);
    startCamera();
  }

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  async function handleIdentify() {
    if (!identifier) {
      toast.error('Введите PIN-код или номер телефона');
      return;
    }

    setChecking(true);
    const result = await checkActiveAttendance(identifier, branchCode);
    setChecking(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    if (result.active && result.attendance) {
      setCheckedIn(true);
      setAttendanceId(result.attendance.id);
      setCheckInTime(result.attendance.check_in_at);
      setStaffName(result.staffName || '');
      if (result.attendance.selfie_url) {
        setSelfiePreview(result.attendance.selfie_url);
      }
      setIdentified(true);
      toast.info(`${result.staffName}, вы уже на смене`);
    } else {
      setStaffName(result.staffName || '');
      setIdentified(true);
      toast.success(`Здравствуйте, ${result.staffName}! Сделайте фото для check-in`);
    }
  }

  async function handleCheckIn() {
    if (!selfiePreview) {
      toast.error('Сделайте фото для check-in');
      return;
    }

    setPending(true);
    const result = await staffCheckIn({
      identifier,
      branchCode,
      method: 'qr_code',
      lat: location?.lat,
      lng: location?.lng,
      deviceInfo: navigator.userAgent,
      selfieBase64: selfiePreview,
    });

    if (result?.error) {
      if (result.activeAttendance) {
        setCheckedIn(true);
        setAttendanceId(result.activeAttendance.id);
        setCheckInTime(result.activeAttendance.check_in_at);
        toast.info('Вы уже на смене');
      } else {
        toast.error(result.error);
      }
    } else if (result?.data) {
      setCheckedIn(true);
      setAttendanceId(result.data.id);
      setCheckInTime(result.data.check_in_at);
      setStaffName(result.staff?.full_name || '');
      toast.success('Check-in выполнен!');
    }
    setPending(false);
  }

  async function handleCheckOut() {
    setPending(true);
    const result = await staffCheckOut(attendanceId, {
      method: 'qr_code',
      lat: location?.lat,
      lng: location?.lng,
    });

    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success('Check-out выполнен!');
      setCheckedIn(false);
      setIdentified(false);
      setIdentifier('');
      setAttendanceId('');
      setSelfiePreview(null);
      setStaffName('');
    }
    setPending(false);
  }

  function handleReset() {
    stopCamera();
    setIdentified(false);
    setCheckedIn(false);
    setIdentifier('');
    setAttendanceId('');
    setCheckInTime('');
    setSelfiePreview(null);
    setStaffName('');
  }

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="text-3xl mb-2">🍽️</div>
          <CardTitle>FoodLink Staff</CardTitle>
          <CardDescription>
            {checkedIn ? 'Вы на смене' : identified ? `Здравствуйте, ${staffName}` : 'Отметка прихода / ухода'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">

          {/* Step 1: Identify */}
          {!identified ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="identifier">PIN-код или телефон</Label>
                <Input
                  id="identifier"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Введите PIN или номер"
                  className="text-center text-lg tracking-widest"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleIdentify()}
                />
              </div>

              {location && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" />
                  Геолокация определена
                </div>
              )}

              <Button onClick={handleIdentify} className="w-full" size="lg" disabled={checking}>
                {checking ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Search className="h-4 w-4 mr-2" />
                )}
                Продолжить
              </Button>
            </>
          ) : !checkedIn ? (
            /* Step 2: Take selfie & check in */
            <>
              <div className="space-y-2">
                <Label>Фото (селфи) *</Label>

                {selfiePreview ? (
                  <div className="relative">
                    <img
                      src={selfiePreview}
                      alt="Selfie"
                      className="w-full aspect-square object-cover rounded-lg border"
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      className="absolute bottom-2 right-2"
                      onClick={retakeSelfie}
                    >
                      <RefreshCw className="h-4 w-4 mr-1" />
                      Переснять
                    </Button>
                  </div>
                ) : cameraActive ? (
                  <div className="relative">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full aspect-square object-cover rounded-lg border bg-black"
                      style={{ transform: 'scaleX(-1)' }}
                    />
                    <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-3">
                      <Button
                        size="lg"
                        className="h-14 w-14 rounded-full shadow-lg"
                        onClick={takeSnapshot}
                      >
                        <Camera className="h-6 w-6" />
                      </Button>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="h-10 w-10 rounded-full self-end"
                        onClick={stopCamera}
                      >
                        <X className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="w-full h-36 rounded-lg border-2 border-dashed border-muted-foreground/30 flex flex-col items-center justify-center gap-2 hover:border-primary/50 transition-colors"
                  >
                    <Camera className="h-10 w-10 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Открыть камеру</span>
                  </button>
                )}

                {cameraError && (
                  <p className="text-sm text-destructive">{cameraError}</p>
                )}
              </div>

              <Button onClick={handleCheckIn} className="w-full" size="lg" disabled={pending}>
                {pending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <LogIn className="h-4 w-4 mr-2" />
                )}
                Check-in
              </Button>

              <Button variant="ghost" size="sm" className="w-full" onClick={handleReset}>
                Другой сотрудник
              </Button>
            </>
          ) : (
            /* Step 3: On shift — show check-out */
            <>
              <div className="text-center space-y-3">
                <Badge variant="default" className="text-base px-4 py-1">На смене</Badge>
                {staffName && <p className="font-medium text-lg">{staffName}</p>}
                {selfiePreview && (
                  <img src={selfiePreview} alt="Check-in selfie" className="w-20 h-20 rounded-full object-cover mx-auto border-2 border-primary" />
                )}
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  Начало: {checkInTime ? formatDateTime(checkInTime) : '—'}
                </div>
              </div>

              <Button onClick={handleCheckOut} variant="destructive" className="w-full" size="lg" disabled={pending}>
                {pending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4 mr-2" />
                )}
                Check-out
              </Button>

              <Button variant="ghost" size="sm" className="w-full" onClick={handleReset}>
                Другой сотрудник
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
