import { Alert } from "react-bootstrap";

export default function AccessNotice({
  accessChecking,
  accessError,
  hasValidRequestedId,
}) {
  return (
    <Alert
      variant={accessError ? "warning" : "info"}
      className="access-notice"
    >
      {accessChecking
        ? "Memeriksa akses pemilik..."
        : accessError ||
          (hasValidRequestedId
            ? "Mode baca saja. ID tidak sesuai atau akses pemilik belum dikonfigurasi."
            : "Mode baca saja. ID pemilik 32 digit dapat disertakan pada URL untuk mengubah data.")}
    </Alert>
  );
}
