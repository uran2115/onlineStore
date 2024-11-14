import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';


const AdminTile = ({ title, component }) => {
    return (
        <div className="admin-tile">
            <h2>{title}</h2>
            <Link to={`/admin/${component.toLowerCase()}`}>Manage</Link>
        </div >
    );
};

AdminTile.propTypes = {
    title: PropTypes.string.isRequired,
    component: PropTypes.string.isRequired
};

export default AdminTile;