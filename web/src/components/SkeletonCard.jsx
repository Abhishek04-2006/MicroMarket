export default function SkeletonCard() {
    return (
        <div className="skeleton-card">
            <div className="skeleton-image" />
            <div style={{ padding: 16 }}>
                <div className="skeleton-text" style={{ width: '40%', height: 12 }} />
                <div className="skeleton-text" style={{ width: '85%', height: 16, marginTop: 12 }} />
                <div className="skeleton-text" style={{ width: '70%', height: 14, marginTop: 8 }} />
                <div className="skeleton-text" style={{ width: '55%', height: 14 }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', margin: '16px 16px 0' }}>
                    <div className="skeleton-text" style={{ width: '30%', height: 20, margin: 0 }} />
                    <div className="skeleton-text" style={{ width: '25%', height: 14, margin: 0 }} />
                </div>
            </div>
        </div>
    );
}
