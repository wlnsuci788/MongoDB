const ProfilePage = () => {
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Profile Admin</h2>
          <p>Kelola detail akun, password, dan informasi profil Anda.</p>
        </div>
      </div>
      <div className="profile-card">
        <div className="profile-field">
          <label>Nama</label>
          <span>Admin Demo</span>
        </div>
        <div className="profile-field">
          <label>Email</label>
          <span>admin@example.com</span>
        </div>
        <div className="profile-field">
          <label>Role</label>
          <span>Admin</span>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
